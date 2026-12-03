import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import type http from "node:http";
import YAML from "yaml";
import { AnthropicProvider, LlmError, type LlmProvider } from "../ai/llm-provider.js";
import { synthesizeFindings, LIMITS, type NoteSource, type ProposedFinding } from "../ai/research-assistant.js";
import { TokenLedger } from "../ai/token-ledger.js";
import { isPlaceholder } from "../blueprint/placeholders.js";
import { SpecEditor } from "../blueprint/spec-editor.js";
import { StudioEditError, unwrapEdit } from "./edit-errors.js";
import { buildProjectModel } from "./project-model.js";

const SOURCE_TYPES = ["interview", "survey", "analytics", "stakeholderWorkshop", "contentAudit", "competitorReview", "usabilityTest", "other"];
const ID = /^[a-z0-9][a-z0-9-]{0,80}$/;
const MAX_NOTE_CHARS = 200_000;
const PROPOSAL_TTL_MS = 2 * 60 * 60 * 1000;

interface StoredProposal {
  workspace: string;
  proposal: ProposedFinding;
  sourceTitle: string;
  model: string;
  createdAt: number;
}

/** Everything the assistant remembers while the Studio runs. Nothing here is written to disk, least of all the key. */
export class AssistantState {
  sessionKey?: string;
  readonly ledger: TokenLedger;
  readonly provider: LlmProvider;
  readonly proposals = new Map<string, StoredProposal>();

  constructor(options: { provider?: LlmProvider } = {}) {
    const envLimit = Number(process.env.SITESPEC_LLM_SESSION_TOKEN_LIMIT);
    this.ledger = new TokenLedger(Number.isFinite(envLimit) && envLimit > 0 ? envLimit : undefined);
    this.provider = options.provider ?? new AnthropicProvider({ getApiKey: () => this.resolveKey() });
  }

  private resolveKey(): string | undefined {
    return this.sessionKey || process.env.SITESPEC_LLM_KEY || process.env.ANTHROPIC_API_KEY || undefined;
  }

  keyStatus(): { configured: boolean; source: "session" | "environment" | "none" } {
    if (this.sessionKey) return { configured: true, source: "session" };
    if (process.env.SITESPEC_LLM_KEY || process.env.ANTHROPIC_API_KEY) return { configured: true, source: "environment" };
    return { configured: false, source: "none" };
  }

  prune(): void {
    const cutoff = Date.now() - PROPOSAL_TTL_MS;
    for (const [id, p] of this.proposals) if (p.createdAt < cutoff) this.proposals.delete(id);
    while (this.proposals.size > 200) this.proposals.delete(this.proposals.keys().next().value as string);
  }
}

export interface AssistantRouteContext {
  req: http.IncomingMessage;
  url: URL;
  workspaceDir: string;
  state: AssistantState;
  readBody: () => Promise<string>;
  sendJson: (status: number, data: unknown) => void;
}

class BadRequest extends Error {
  constructor(message: string, public readonly code = "BAD_REQUEST") {
    super(message);
  }
}

const slug = (text: string, words = 8): string =>
  text
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, " ")
    .trim()
    .split(" ")
    .slice(0, words)
    .join("-")
    .slice(0, 60)
    .replace(/-+$/g, "");

const uniqueId = (base: string, taken: Set<string>): string => {
  const root = base || "item";
  let id = root;
  for (let n = 2; taken.has(id); n++) id = `${root}-${n}`;
  return id;
};

const notesDir = (workspace: string): string => path.join(workspace, ".sitespec", "notes");

function llmStatus(code: string): number {
  switch (code) {
    case "INPUT":
    case "NO_KEY":
    case "AUTH":
      return 400;
    case "BUDGET":
      return 402;
    case "RATE_LIMIT":
      return 429;
    default:
      return 502;
  }
}

const parse = (body: string): Record<string, any> => {
  if (!body) return {};
  try {
    return JSON.parse(body);
  } catch {
    throw new BadRequest("The request body is not valid JSON.");
  }
};

function readSpec(specFile: string): Record<string, any> {
  return YAML.parse(fs.readFileSync(specFile, "utf8")) as Record<string, any>;
}

/** Handles /api/studio/assistant/*. Returns true if the request was one of these routes. */
export async function handleAssistantRoute(ctx: AssistantRouteContext): Promise<boolean> {
  const { req, url, sendJson, state } = ctx;
  const base = "/api/studio/assistant";
  if (url.pathname !== base && !url.pathname.startsWith(`${base}/`)) return false;
  const route = url.pathname.slice(base.length) || "/";

  try {
    const body = req.method === "POST" ? parse(await ctx.readBody()) : {};
    const workspace = path.resolve(String(body.workspaceDir || url.searchParams.get("workspaceDir") || ctx.workspaceDir));
    const specFile = path.join(workspace, "sitespec.yaml");
    const status = () => ({ provider: state.provider.name, key: state.keyStatus(), usage: state.ledger.snapshot() });

    if (route === "/status" && req.method === "GET") return sendJson(200, { success: true, ...status() }), true;

    if (route === "/key" && req.method === "POST") {
      const key = typeof body.apiKey === "string" ? body.apiKey.trim() : "";
      if (key && (key.length < 10 || key.length > 400 || /\s/.test(key))) throw new BadRequest("That does not look like an API key.");
      state.sessionKey = key || undefined;
      // The key is held in memory for this session only. It is never written to disk and never sent back.
      return sendJson(200, { success: true, ...status() }), true;
    }

    if (route === "/limit" && req.method === "POST") {
      const tokens = Number(body.tokens);
      state.ledger.setLimit(Number.isFinite(tokens) && tokens > 0 ? Math.floor(tokens) : undefined);
      return sendJson(200, { success: true, ...status() }), true;
    }

    // Dismissing needs no project: a proposal is found by its id alone.
    if (route === "/dismiss" && req.method === "POST") {
      state.proposals.delete(String(body.proposalId ?? ""));
      return sendJson(200, { success: true }), true;
    }

    if (!fs.existsSync(specFile)) return sendJson(404, { success: false, code: "NO_SPEC", error: "There is no project in this workspace yet." }), true;

    if (route === "/notes" && req.method === "GET") {
      const spec = readSpec(specFile);
      const notes = (spec.research?.sources ?? [])
        .filter((s: any) => fs.existsSync(path.join(notesDir(workspace), `${s.id}.txt`)))
        .map((s: any) => ({ id: s.id, title: s.title, chars: fs.readFileSync(path.join(notesDir(workspace), `${s.id}.txt`), "utf8").length }));
      return sendJson(200, { success: true, notes }), true;
    }

    if (route === "/notes" && req.method === "POST") {
      const title = String(body.title ?? "").trim();
      const text = String(body.text ?? "");
      const type = String(body.type ?? "interview");
      if (!title || title.length > 200) throw new BadRequest("Give the notes a title of up to 200 characters.");
      if (!text.trim()) throw new BadRequest("The notes are empty.");
      if (text.length > MAX_NOTE_CHARS) throw new BadRequest(`The notes are longer than ${MAX_NOTE_CHARS.toLocaleString()} characters.`);
      if (!SOURCE_TYPES.includes(type)) throw new BadRequest(`type must be one of: ${SOURCE_TYPES.join(", ")}.`);

      const spec = readSpec(specFile);
      const taken = new Set<string>((spec.research?.sources ?? []).map((s: any) => String(s.id)));
      const id = body.id ? String(body.id) : uniqueId(slug(title), taken);
      if (!ID.test(id)) throw new BadRequest("The source id may only use lowercase letters, numbers and hyphens.");

      const date = typeof body.date === "string" && /^\d{4}-\d{2}-\d{2}$/.test(body.date) ? body.date : new Date().toISOString().slice(0, 10);
      const source: Record<string, unknown> = { id, type, title, date, notes: `Full text kept in .sitespec/notes/${id}.txt` };
      if (typeof body.participants === "string" && body.participants.trim()) source.participants = body.participants.trim().slice(0, 300);

      unwrapEdit(new SpecEditor(specFile).apply([{ op: "upsert", path: ["research", "sources"], value: source as { id: string } & Record<string, unknown> }], { confirmRevokeApproval: body.confirmRevokeApproval === true, ifMatch: body.ifMatch }));
      fs.mkdirSync(notesDir(workspace), { recursive: true });
      fs.writeFileSync(path.join(notesDir(workspace), `${id}.txt`), text, "utf8");
      return sendJson(201, { success: true, sourceId: id, project: buildProjectModel(specFile) }), true;
    }

    if (route === "/synthesize" && req.method === "POST") {
      const spec = readSpec(specFile);
      const sources: Array<{ id: string; title: string }> = (spec.research?.sources ?? []).map((s: any) => ({ id: String(s.id), title: String(s.title) }));
      const wanted: string[] | undefined = Array.isArray(body.sourceIds) ? body.sourceIds.map(String) : undefined;
      const chosen = sources.filter((s) => (wanted ? wanted.includes(s.id) : true) && ID.test(s.id) && fs.existsSync(path.join(notesDir(workspace), `${s.id}.txt`)));
      if (wanted && wanted.length > chosen.length) throw new BadRequest("Some of those sources have no notes to read.");
      const notes: NoteSource[] = chosen.map((s) => ({ id: s.id, title: s.title, text: fs.readFileSync(path.join(notesDir(workspace), `${s.id}.txt`), "utf8") }));
      const audiences = (spec.site?.audiences ?? []).map((a: any) => ({ id: String(a.id), name: String(a.name) }));

      const result = await synthesizeFindings({ provider: state.provider, ledger: state.ledger, notes, audiences });
      state.prune();
      const titles = new Map(chosen.map((c) => [c.id, c.title]));
      const proposals = result.proposals.map((proposal) => {
        const id = `p-${crypto.randomBytes(6).toString("hex")}`;
        state.proposals.set(id, { workspace, proposal, sourceTitle: titles.get(proposal.sourceId) ?? "", model: result.model, createdAt: Date.now() });
        return { id, ...proposal, sourceTitle: titles.get(proposal.sourceId) ?? "" };
      });
      return sendJson(200, { success: true, proposals, rejected: result.rejected, callUsage: result.usage, ...status() }), true;
    }

    if (route === "/accept" && req.method === "POST") {
      const stored = state.proposals.get(String(body.proposalId ?? ""));
      if (!stored || stored.workspace !== workspace) throw new BadRequest("That proposal is no longer available. Run the assistant again.", "NO_PROPOSAL");

      const spec = readSpec(specFile);
      const audienceIds = new Set<string>((spec.site?.audiences ?? []).map((a: any) => String(a.id)));
      const edits = (body.edits ?? {}) as Record<string, unknown>;
      const statement = (typeof edits.statement === "string" ? edits.statement : stored.proposal.statement).trim();
      const implication = (typeof edits.implication === "string" ? edits.implication : stored.proposal.implication ?? "").trim();
      const confidence = typeof edits.confidence === "string" ? edits.confidence : stored.proposal.confidence;
      const chosenAudiences = (Array.isArray(edits.audienceIds) ? (edits.audienceIds as unknown[]) : stored.proposal.audienceIds).filter((a): a is string => typeof a === "string" && audienceIds.has(a));

      if (!statement || statement.length > LIMITS.statement || isPlaceholder(statement)) throw new BadRequest(`The finding needs a statement of up to ${LIMITS.statement} characters.`);
      if (implication.length > LIMITS.implication || isPlaceholder(implication)) throw new BadRequest("The implication is too long or contains placeholder text.");
      if (!["low", "medium", "high"].includes(confidence)) throw new BadRequest("confidence must be low, medium or high.");

      const taken = new Set<string>((spec.research?.findings ?? []).map((f: any) => String(f.id)));
      const id = uniqueId(`finding-${slug(statement, 6)}`, taken);
      const finding: Record<string, unknown> = { id, statement, sourceIds: [stored.proposal.sourceId], confidence };
      if (chosenAudiences.length) finding.audienceIds = chosenAudiences;
      if (implication) finding.implication = implication;

      unwrapEdit(new SpecEditor(specFile).apply([{ op: "upsert", path: ["research", "findings"], value: finding as { id: string } & Record<string, unknown> }], { confirmRevokeApproval: body.confirmRevokeApproval === true, ifMatch: body.ifMatch }));

      // The schema has no field for the supporting quote, so the proof of where the finding came from is kept beside the notes.
      fs.mkdirSync(notesDir(workspace), { recursive: true });
      const provPath = path.join(notesDir(workspace), "provenance.json");
      let prov: Record<string, unknown> = {};
      try {
        prov = JSON.parse(fs.readFileSync(provPath, "utf8"));
      } catch {
        prov = {};
      }
      prov[id] = { sourceId: stored.proposal.sourceId, quote: stored.proposal.quote, proposedStatement: stored.proposal.statement, model: stored.model, acceptedAt: new Date().toISOString() };
      fs.writeFileSync(provPath, JSON.stringify(prov, null, 2), "utf8");

      state.proposals.delete(String(body.proposalId));
      return sendJson(201, { success: true, findingId: id, project: buildProjectModel(specFile) }), true;
    }

    return sendJson(404, { success: false, code: "NOT_FOUND", error: "Unknown assistant route." }), true;
  } catch (err) {
    if (err instanceof StudioEditError) return sendJson(err.status, err.toJSON()), true;
    if (err instanceof LlmError) return sendJson(llmStatus(err.code), { success: false, code: err.code, error: err.message }), true;
    if (err instanceof BadRequest) return sendJson(400, { success: false, code: err.code, error: err.message }), true;
    return sendJson(500, { success: false, error: (err as Error).message }), true;
  }
}
