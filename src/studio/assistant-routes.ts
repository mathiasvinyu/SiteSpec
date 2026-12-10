import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import type http from "node:http";
import YAML from "yaml";
import { AnthropicProvider, LlmError, type LlmProvider } from "../ai/llm-provider.js";
import { synthesizeFindings, LIMITS, type NoteSource, type ProposedFinding } from "../ai/research-assistant.js";
import {
  BUILD_COPY_LIMITS,
  STRUCTURE_LIMITS,
  proposeSectionCopy,
  proposeStructure,
  type ProposedSectionField,
  type ProposedStructurePage
} from "../ai/stage-assistants.js";
import { TokenLedger } from "../ai/token-ledger.js";
import { isPlaceholder } from "../blueprint/placeholders.js";
import { SpecEditor } from "../blueprint/spec-editor.js";
import { StudioEditError, unwrapEdit } from "./edit-errors.js";
import { ActionInputError, addPage } from "./project-actions.js";
import { buildProjectModel, locateSection } from "./project-model.js";
import { getAvailableSectionCatalog } from "./section-catalog.js";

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

type StoredStructureProposal =
  | { kind: "page"; workspace: string; proposal: ProposedStructurePage; model: string; createdAt: number }
  | { kind: "iaRationale"; workspace: string; iaRationale: string; model: string; createdAt: number };

interface StoredBuildProposal {
  workspace: string;
  pageId: string;
  sectionId: string;
  componentType: string;
  rationale?: string;
  fields: ProposedSectionField[];
  model: string;
  createdAt: number;
}

/** Everything the assistant remembers while the Studio runs. Nothing here is written to disk, least of all the key. */
export class AssistantState {
  sessionKey?: string;
  readonly ledger: TokenLedger;
  readonly provider: LlmProvider;
  readonly proposals = new Map<string, StoredProposal>();
  readonly structureProposals = new Map<string, StoredStructureProposal>();
  readonly buildProposals = new Map<string, StoredBuildProposal>();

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
    const pruneMap = <T extends { createdAt: number }>(map: Map<string, T>): void => {
      for (const [id, p] of map) if (p.createdAt < cutoff) map.delete(id);
      while (map.size > 200) map.delete(map.keys().next().value as string);
    };
    pruneMap(this.proposals);
    pruneMap(this.structureProposals);
    pruneMap(this.buildProposals);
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
      const id = String(body.proposalId ?? "");
      state.proposals.delete(id);
      state.structureProposals.delete(id);
      state.buildProposals.delete(id);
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

    if (route === "/structure/propose" && req.method === "POST") {
      const spec = readSpec(specFile);
      const guidance = typeof body.guidance === "string" ? body.guidance.trim() : undefined;
      const result = await proposeStructure({
        provider: state.provider,
        ledger: state.ledger,
        context: {
          site: {
            name: String(spec.site?.name ?? ""),
            tagline: String(spec.site?.tagline ?? ""),
            industry: String(spec.business?.industry ?? ""),
            summary: String(spec.business?.summary ?? ""),
            valueProposition: String(spec.business?.valueProposition ?? "")
          },
          audiences: (spec.site?.audiences ?? []).map((a: any) => ({
            id: String(a.id),
            name: String(a.name ?? ""),
            needs: Array.isArray(a.needs) ? a.needs.map(String) : []
          })),
          goals: (spec.site?.goals ?? []).map((g: any) => ({
            id: String(g.id),
            name: String(g.name ?? ""),
            targetAction: typeof g.targetAction === "string" ? g.targetAction : undefined
          })),
          findings: (spec.research?.findings ?? []).map((f: any) => ({
            id: String(f.id),
            statement: String(f.statement ?? ""),
            implication: typeof f.implication === "string" ? f.implication : undefined
          })),
          existingPages: (spec.pages ?? []).map((p: any) => ({
            id: String(p.id),
            title: String(p.title ?? ""),
            path: String(p.path ?? "")
          })),
          allowedSectionTypes: getAvailableSectionCatalog(spec),
          guidance
        }
      });

      state.prune();
      const now = Date.now();
      let iaRationaleProposal: { id: string; text: string } | null = null;
      if (result.iaRationale) {
        const id = `sr-${crypto.randomBytes(6).toString("hex")}`;
        state.structureProposals.set(id, { kind: "iaRationale", workspace, iaRationale: result.iaRationale, model: result.model, createdAt: now });
        iaRationaleProposal = { id, text: result.iaRationale };
      }
      const pages = result.pages.map((proposal) => {
        const id = `sp-${crypto.randomBytes(6).toString("hex")}`;
        state.structureProposals.set(id, { kind: "page", workspace, proposal, model: result.model, createdAt: now });
        return { id, ...proposal };
      });
      return sendJson(200, { success: true, iaRationaleProposal, pages, rejected: result.rejected, callUsage: result.usage, ...status() }), true;
    }

    if (route === "/structure/accept" && req.method === "POST") {
      const proposalId = String(body.proposalId ?? "");
      const stored = state.structureProposals.get(proposalId);
      if (!stored || stored.workspace !== workspace) {
        throw new BadRequest("That structure proposal is no longer available. Run the assistant again.", "NO_PROPOSAL");
      }
      const edits = (body.edits ?? {}) as Record<string, unknown>;

      if (stored.kind === "iaRationale") {
        const text = (typeof edits.iaRationale === "string" ? edits.iaRationale : stored.iaRationale).trim();
        if (!text || text.length > STRUCTURE_LIMITS.iaRationale || isPlaceholder(text)) {
          throw new BadRequest(`The IA rationale must be 1 to ${STRUCTURE_LIMITS.iaRationale} characters without placeholder text.`);
        }
        unwrapEdit(
          new SpecEditor(specFile).apply(
            [{ op: "set", path: ["research", "iaRationale"], value: text }],
            { confirmRevokeApproval: body.confirmRevokeApproval === true, ifMatch: body.ifMatch }
          )
        );
        state.structureProposals.delete(proposalId);
        return sendJson(200, { success: true, kind: "iaRationale", iaRationale: text, project: buildProjectModel(specFile) }), true;
      }

      const spec = readSpec(specFile);
      const validAudiences = new Set<string>((spec.site?.audiences ?? []).map((a: any) => String(a.id)));
      const validGoals = new Set<string>((spec.site?.goals ?? []).map((g: any) => String(g.id)));
      const validFindings = new Set<string>((spec.research?.findings ?? []).map((f: any) => String(f.id)));
      const validSections = new Set<string>(getAvailableSectionCatalog(spec).map((s) => s.type));

      const title = (typeof edits.title === "string" ? edits.title : stored.proposal.title).trim();
      const pagePath = (typeof edits.path === "string" ? edits.path : stored.proposal.path).trim();
      const purpose = (typeof edits.purpose === "string" ? edits.purpose : stored.proposal.purpose).trim();
      const rationale = (typeof edits.rationale === "string" ? edits.rationale : stored.proposal.rationale).trim();
      const inPrimaryNav = typeof edits.inPrimaryNav === "boolean" ? edits.inPrimaryNav : stored.proposal.inPrimaryNav;

      if (!title || title.length > STRUCTURE_LIMITS.title || isPlaceholder(title)) {
        throw new BadRequest(`Page title must be 1 to ${STRUCTURE_LIMITS.title} characters without placeholder text.`);
      }
      if (!purpose || purpose.length > STRUCTURE_LIMITS.purpose || isPlaceholder(purpose)) {
        throw new BadRequest(`Page purpose must be 1 to ${STRUCTURE_LIMITS.purpose} characters without placeholder text.`);
      }
      if (!rationale || rationale.length > STRUCTURE_LIMITS.rationale || isPlaceholder(rationale)) {
        throw new BadRequest(`Page rationale must be 1 to ${STRUCTURE_LIMITS.rationale} characters without placeholder text.`);
      }

      const created = addPage(specFile, {
        title,
        path: pagePath,
        purpose,
        rationale,
        inPrimaryNav,
        audienceIds: stored.proposal.audienceIds.filter((id) => validAudiences.has(id)),
        goalIds: stored.proposal.goalIds.filter((id) => validGoals.has(id)),
        evidenceIds: stored.proposal.evidenceIds.filter((id) => validFindings.has(id)),
        sectionTypes: stored.proposal.sectionTypes.filter((t) => validSections.has(t)),
        ifMatch: body.ifMatch,
        confirmRevokeApproval: body.confirmRevokeApproval === true
      });
      state.structureProposals.delete(proposalId);
      return sendJson(201, { success: true, kind: "page", pageId: created.pageId, path: created.path, project: buildProjectModel(specFile) }), true;
    }

    if (route === "/build/propose" && req.method === "POST") {
      const sectionId = String(body.sectionId ?? "").trim();
      if (!sectionId) throw new BadRequest("Specify the sectionId to draft copy for.");
      const loc = locateSection(specFile, sectionId);
      if (!loc) throw new BadRequest(`Section "${sectionId}" was not found in this specification.`, "NOT_FOUND");

      const spec = readSpec(specFile);
      const page = (spec.pages ?? []).find((p: any) => String(p.id) === loc.pageId) ?? {};
      const allAudiences = (spec.site?.audiences ?? []).map((a: any) => ({
        id: String(a.id),
        name: String(a.name ?? ""),
        needs: Array.isArray(a.needs) ? a.needs.map(String) : []
      }));
      const pageAudIds = new Set<string>(Array.isArray(page.audienceIds) ? page.audienceIds.map(String) : []);
      const relevantAudiences = pageAudIds.size ? allAudiences.filter((a: any) => pageAudIds.has(a.id)) : allAudiences;

      const allFindings = (spec.research?.findings ?? []).map((f: any) => ({
        id: String(f.id),
        statement: String(f.statement ?? ""),
        implication: typeof f.implication === "string" ? f.implication : undefined
      }));
      const pageEvIds = new Set<string>(Array.isArray(page.evidenceIds) ? page.evidenceIds.map(String) : []);
      const relevantFindings = pageEvIds.size ? allFindings.filter((f: any) => pageEvIds.has(f.id)) : allFindings;

      const guidance = typeof body.guidance === "string" ? body.guidance.trim() : undefined;
      const result = await proposeSectionCopy({
        provider: state.provider,
        ledger: state.ledger,
        context: {
          site: {
            name: String(spec.site?.name ?? ""),
            tagline: String(spec.site?.tagline ?? ""),
            industry: String(spec.business?.industry ?? ""),
            summary: String(spec.business?.summary ?? ""),
            valueProposition: String(spec.business?.valueProposition ?? ""),
            brandVoiceTone: Array.isArray(spec.business?.brandVoice?.tone) ? spec.business.brandVoice.tone.map(String) : [],
            brandVoiceGuidelines: Array.isArray(spec.business?.brandVoice?.styleGuidelines) ? spec.business.brandVoice.styleGuidelines.map(String) : []
          },
          page: {
            id: loc.pageId,
            title: loc.pageTitle,
            path: loc.pagePath,
            purpose: String(page.purpose ?? ""),
            rationale: String(page.rationale ?? "")
          },
          section: {
            id: loc.sectionId,
            componentType: loc.componentType,
            editableFields: loc.editableFields.map((f) => ({
              key: f.path.map(String).join("."),
              path: f.path,
              label: f.label,
              value: f.value
            }))
          },
          audiences: relevantAudiences.length ? relevantAudiences : allAudiences,
          findings: relevantFindings.length ? relevantFindings : allFindings,
          guidance
        }
      });

      state.prune();
      const id = `bp-${crypto.randomBytes(6).toString("hex")}`;
      if (result.fields.length > 0) {
        state.buildProposals.set(id, {
          workspace,
          pageId: loc.pageId,
          sectionId: loc.sectionId,
          componentType: loc.componentType,
          rationale: result.rationale,
          fields: result.fields,
          model: result.model,
          createdAt: Date.now()
        });
      }
      return sendJson(200, {
        success: true,
        proposal: {
          id: result.fields.length > 0 ? id : null,
          pageId: loc.pageId,
          sectionId: loc.sectionId,
          componentType: loc.componentType,
          rationale: result.rationale,
          fields: result.fields
        },
        rejected: result.rejected,
        callUsage: result.usage,
        ...status()
      }), true;
    }

    if (route === "/build/accept" && req.method === "POST") {
      const proposalId = String(body.proposalId ?? "");
      const stored = state.buildProposals.get(proposalId);
      if (!stored || stored.workspace !== workspace) {
        throw new BadRequest("That copy proposal is no longer available. Run the assistant again.", "NO_PROPOSAL");
      }
      const loc = locateSection(specFile, stored.sectionId);
      if (!loc) {
        state.buildProposals.delete(proposalId);
        throw new BadRequest(`Section "${stored.sectionId}" no longer exists in this specification.`, "NOT_FOUND");
      }

      const validKeys = new Set(loc.editableFields.map((f) => f.path.map(String).join(".")));
      const selectedSet = Array.isArray(body.selectedKeys) ? new Set(body.selectedKeys.map(String)) : null;
      const overrides = (typeof body.overrides === "object" && body.overrides !== null ? body.overrides : {}) as Record<string, unknown>;

      const chosen = stored.fields.filter((f) => validKeys.has(f.key) && (!selectedSet || selectedSet.has(f.key)));
      if (chosen.length === 0) {
        throw new BadRequest("Select at least one proposed field to apply.");
      }

      const ops: Array<{ op: "set"; path: Array<string | number | { id: string }>; value: string }> = [];
      for (const field of chosen) {
        const val = (typeof overrides[field.key] === "string" ? (overrides[field.key] as string) : field.proposedValue).trim();
        if (!val || val.length > BUILD_COPY_LIMITS.value || isPlaceholder(val)) {
          throw new BadRequest(`Field "${field.label}" must be 1 to ${BUILD_COPY_LIMITS.value} characters without placeholder text.`);
        }
        ops.push({ op: "set", path: [...loc.editPath, ...field.path], value: val });
      }

      unwrapEdit(
        new SpecEditor(specFile).apply(ops, {
          confirmRevokeApproval: body.confirmRevokeApproval === true,
          ifMatch: body.ifMatch
        })
      );
      state.buildProposals.delete(proposalId);
      return sendJson(200, {
        success: true,
        pageId: loc.pageId,
        sectionId: loc.sectionId,
        updatedCount: ops.length,
        project: buildProjectModel(specFile),
        section: locateSection(specFile, loc.sectionId)
      }), true;
    }

    return sendJson(404, { success: false, code: "NOT_FOUND", error: "Unknown assistant route." }), true;
  } catch (err) {
    if (err instanceof StudioEditError) return sendJson(err.status, err.toJSON()), true;
    if (err instanceof ActionInputError) return sendJson(err.status, { success: false, code: err.code, error: err.message }), true;
    if (err instanceof LlmError) return sendJson(llmStatus(err.code), { success: false, code: err.code, error: err.message }), true;
    if (err instanceof BadRequest) return sendJson(400, { success: false, code: err.code, error: err.message }), true;
    return sendJson(500, { success: false, error: (err as Error).message }), true;
  }
}
