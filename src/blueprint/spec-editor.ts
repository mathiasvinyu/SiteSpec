import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import YAML, { isMap, isSeq, type Document } from "yaml";
import { computeContentHash } from "../canonical/hash.js";
import { parseSiteSpec } from "../canonical/serializer.js";
import { validateSiteSpec } from "../validator/index.js";
import { stampContentHash } from "../cli/content-hash-stamp.js";

/**
 * The one way the Studio (and anything else) changes a specification on disk.
 *
 * Every edit is applied to the YAML document in place, so comments, key order and formatting survive, and then:
 *  - the result must not introduce a validation error that was not already there,
 *  - the content hash is re-stamped,
 *  - an approved spec is only edited if the caller confirms, and the edit withdraws the approval, because the
 *    sign-off covered different content,
 *  - the file is replaced atomically, and refused if it changed on disk since it was read.
 */

export type PathSegment = string | number | { id: string };

export type EditOp =
  /** Set the value at a path, creating it if needed. */
  | { op: "set"; path: PathSegment[]; value: unknown }
  /** Add an item to the array at `path`, or merge into the item that already has the same `id`. */
  | { op: "upsert"; path: PathSegment[]; value: { id: string } & Record<string, unknown> }
  /** Remove the item with this `id` from the array at `path`. */
  | { op: "remove"; path: PathSegment[]; id: string }
  /** Reorder an item within the array at `path` from index `from` to index `to`. */
  | { op: "move"; path: PathSegment[]; from: number; to: number }
  /** Delete the key or element at a path. */
  | { op: "delete"; path: PathSegment[] };

export interface EditProblem {
  code?: string;
  path?: string;
  message: string;
}

export type EditFailureCode = "SYNTAX" | "BAD_OP" | "INVALID" | "APPROVAL_WOULD_BE_REVOKED" | "CONFLICT" | "UNREADABLE";

export interface EditFailure {
  ok: false;
  code: EditFailureCode;
  message: string;
  problems?: EditProblem[];
}

export interface EditSuccess {
  ok: true;
  /** False when the edit left the file exactly as it was. */
  changed: boolean;
  /** Identifies the file's content now; pass it as `ifMatch` on the next edit to detect outside changes. */
  etag: string;
  /** True when the spec was approved and this edit withdrew the approval. */
  revokedApproval: boolean;
  contentHash?: string;
  /** Warnings this edit introduced (for example an audience no page serves). */
  introducedWarnings: EditProblem[];
}

export type EditResult = EditSuccess | EditFailure;

export interface ApplyOptions {
  /** Required to edit an approved spec. The edit then withdraws the approval. */
  confirmRevokeApproval?: boolean;
  /** The etag from the last read. The edit is refused if the file has changed since. */
  ifMatch?: string;
}

class EditError extends Error {
  constructor(
    public readonly code: EditFailureCode,
    message: string,
    public readonly problems?: EditProblem[]
  ) {
    super(message);
  }
}

export const etagOf = (raw: string): string => crypto.createHash("sha256").update(raw).digest("hex").slice(0, 16);

const CANDIDATE_WIDTHS = [80, 100, 0, 120, 90, 72, 60];

/** Finds the line width that makes a document serialise back to exactly the text it was read from. */
export function detectLineWidth(raw: string): number {
  let best = CANDIDATE_WIDTHS[0];
  let bestDiff = Number.POSITIVE_INFINITY;
  for (const width of CANDIDATE_WIDTHS) {
    const out = YAML.parseDocument(raw).toString({ lineWidth: width });
    if (out === raw) return width;
    const a = raw.split("\n");
    const b = out.split("\n");
    let diff = Math.abs(a.length - b.length);
    for (let i = 0; i < Math.min(a.length, b.length); i++) if (a[i] !== b[i]) diff++;
    if (diff < bestDiff) {
      bestDiff = diff;
      best = width;
    }
  }
  return best;
}

/**
 * The problems in `after` that were not already in `before`. Problems are matched by what they say, not where they
 * sit, so moving a section that was already invalid (which changes its path) is not mistaken for a new error. Each
 * earlier problem cancels out one later one, so a second occurrence of the same problem still counts as new.
 */
function introducedProblems<T extends EditProblem>(before: T[], after: T[]): T[] {
  const signature = (p: EditProblem): string => `${p.code ?? ""}|${p.message}`;
  const remaining = new Map<string, number>();
  for (const b of before) remaining.set(signature(b), (remaining.get(signature(b)) ?? 0) + 1);
  const fresh: T[] = [];
  for (const a of after) {
    const left = remaining.get(signature(a)) ?? 0;
    if (left > 0) remaining.set(signature(a), left - 1);
    else fresh.push(a);
  }
  return fresh;
}

/** Turns `{ id }` segments into array indexes by looking at the document as it currently is. */
function resolvePath(doc: Document, segments: PathSegment[]): Array<string | number> {
  const resolved: Array<string | number> = [];
  for (const seg of segments) {
    if (typeof seg === "object") {
      const node = doc.getIn(resolved, true);
      if (!isSeq(node)) throw new EditError("BAD_OP", `Cannot look up id "${seg.id}": ${resolved.join(".") || "(root)"} is not a list`);
      const idx = node.items.findIndex((item) => isMap(item) && item.get("id") === seg.id);
      if (idx === -1) throw new EditError("BAD_OP", `No item with id "${seg.id}" in ${resolved.join(".")}`);
      resolved.push(idx);
    } else {
      resolved.push(seg);
    }
  }
  return resolved;
}

function applyOp(doc: Document, op: EditOp): void {
  const path = resolvePath(doc, op.path);
  switch (op.op) {
    case "set":
      doc.setIn(path, op.value);
      return;
    case "delete":
      if (!doc.hasIn(path)) return;
      doc.deleteIn(path);
      return;
    case "remove": {
      const seq = doc.getIn(path, true);
      if (!isSeq(seq)) throw new EditError("BAD_OP", `${path.join(".")} is not a list`);
      const idx = seq.items.findIndex((item) => isMap(item) && item.get("id") === op.id);
      if (idx === -1) throw new EditError("BAD_OP", `No item with id "${op.id}" in ${path.join(".")}`);
      seq.items.splice(idx, 1);
      return;
    }
    case "move": {
      const seq = doc.getIn(path, true);
      if (!isSeq(seq)) throw new EditError("BAD_OP", `${path.join(".")} is not a list`);
      if (
        !Number.isInteger(op.from) ||
        !Number.isInteger(op.to) ||
        op.from < 0 ||
        op.from >= seq.items.length ||
        op.to < 0 ||
        op.to >= seq.items.length
      ) {
        throw new EditError("BAD_OP", `Move indexes (${op.from} -> ${op.to}) are out of bounds for ${path.join(".")} (length ${seq.items.length})`);
      }
      if (op.from === op.to) return;
      const [item] = seq.items.splice(op.from, 1);
      seq.items.splice(op.to, 0, item);
      return;
    }
    case "upsert": {
      const existing = doc.getIn(path, true);
      if (existing === undefined || existing === null) {
        doc.setIn(path, [op.value]);
        return;
      }
      if (!isSeq(existing)) throw new EditError("BAD_OP", `${path.join(".")} is not a list`);
      const idx = existing.items.findIndex((item) => isMap(item) && item.get("id") === op.value.id);
      if (idx === -1) {
        existing.add(doc.createNode(op.value));
      } else {
        for (const [key, val] of Object.entries(op.value)) doc.setIn([...path, idx, key], val);
      }
      return;
    }
    default:
      throw new EditError("BAD_OP", `Unknown operation`);
  }
}

export class SpecEditor {
  constructor(private readonly specFile: string) {}

  /** The file's current text and the etag that identifies it. */
  read(): { raw: string; etag: string; spec: Record<string, any> } {
    let raw: string;
    try {
      raw = fs.readFileSync(this.specFile, "utf8");
    } catch (err) {
      throw new EditError("UNREADABLE", `Cannot read ${this.specFile}: ${(err as Error).message}`);
    }
    // A file that is not valid YAML must reach apply(), which reports it as a SYNTAX failure, so parse leniently here.
    let spec: Record<string, any> = {};
    try {
      spec = (YAML.parse(raw) as Record<string, any>) ?? {};
    } catch {
      spec = {};
    }
    return { raw, etag: etagOf(raw), spec };
  }

  apply(ops: EditOp[], options: ApplyOptions = {}): EditResult {
    return this.mutate((doc) => {
      for (const op of ops) applyOp(doc, op);
    }, options);
  }

  /**
   * Like `apply`, for callers that change the YAML document directly. The same rules hold: comments survive, the
   * edit must not introduce a validation error, the hash is re-stamped and approved specs are protected.
   */
  mutate(mutation: (doc: Document) => void, options: ApplyOptions = {}): EditResult {
    try {
      return this.run(mutation, options);
    } catch (err) {
      if (err instanceof EditError) return { ok: false, code: err.code, message: err.message, problems: err.problems };
      throw err;
    }
  }

  private run(mutation: (doc: Document) => void, options: ApplyOptions): EditResult {
    const { raw, etag } = this.read();
    if (options.ifMatch && options.ifMatch !== etag) {
      throw new EditError("CONFLICT", "The specification changed on disk since it was read. Reload it and try again.");
    }

    const doc = YAML.parseDocument(raw);
    if (doc.errors.length > 0) {
      throw new EditError("SYNTAX", "The specification is not valid YAML, so it cannot be edited safely.", doc.errors.map((e) => ({ message: e.message })));
    }
    const lineWidth = detectLineWidth(raw);

    // Editing an approved spec withdraws the approval, so the caller must say that is intended.
    const wasApproved = doc.getIn(["metadata", "status"]) === "approved";
    if (wasApproved && !options.confirmRevokeApproval) {
      throw new EditError(
        "APPROVAL_WOULD_BE_REVOKED",
        "This specification is approved. Editing it withdraws the approval, because the sign-off covered different content. Confirm to continue."
      );
    }

    mutation(doc);
    if (wasApproved) {
      doc.setIn(["metadata", "status"], "draft");
      doc.deleteIn(["metadata", "approval"]);
    }

    let next = doc.toString({ lineWidth });
    if (next === raw) {
      return { ok: true, changed: false, etag, revokedApproval: false, introducedWarnings: [] };
    }

    // The edit must leave a spec that parses and that has no validation error it did not already have.
    let parsed: Record<string, unknown>;
    try {
      parsed = parseSiteSpec(next) as unknown as Record<string, unknown>;
    } catch (err) {
      throw new EditError("INVALID", `The edit produces a specification that cannot be read: ${(err as Error).message}`);
    }
    const before = validateSiteSpec(raw);
    const after = validateSiteSpec(next);
    const introducedErrors = introducedProblems(before.errors, after.errors);
    if (introducedErrors.length > 0) {
      throw new EditError(
        "INVALID",
        "The edit would make the specification invalid, so nothing was changed.",
        introducedErrors.map((e) => ({ code: e.code, path: e.path, message: e.message }))
      );
    }
    const introducedWarnings = introducedProblems(before.warnings, after.warnings).map((w) => ({ code: w.code, path: w.path, message: w.message }));

    const contentHash = computeContentHash(parsed);
    next = stampContentHash(next, contentHash) ?? next;

    // Refuse to overwrite a change made on disk between reading and writing.
    if (fs.readFileSync(this.specFile, "utf8") !== raw) {
      throw new EditError("CONFLICT", "The specification changed on disk while the edit was being applied. Reload it and try again.");
    }
    const tmp = path.join(path.dirname(this.specFile), `.${path.basename(this.specFile)}.tmp-${process.pid}`);
    fs.writeFileSync(tmp, next, "utf8");
    fs.renameSync(tmp, this.specFile);

    return { ok: true, changed: true, etag: etagOf(next), revokedApproval: wasApproved, contentHash, introducedWarnings };
  }
}

// ---------------------------------------------------------------------------------------------------------------

const isPlainObject = (v: unknown): v is Record<string, unknown> => typeof v === "object" && v !== null && !Array.isArray(v);
const same = (a: unknown, b: unknown): boolean => JSON.stringify(a) === JSON.stringify(b);
const hasUniqueIds = (items: unknown[]): items is Array<{ id: string }> =>
  items.every((i) => isPlainObject(i) && typeof i.id === "string") && new Set(items.map((i) => (i as { id: string }).id)).size === items.length;

/**
 * The smallest list of edits that turns `before` into `after`. Lists of items with ids are compared item by item,
 * so changing one section edits that section only, instead of replacing the whole page.
 */
export function diffToOps(before: unknown, after: unknown, base: PathSegment[] = []): EditOp[] {
  if (same(before, after)) return [];

  if (isPlainObject(before) && isPlainObject(after)) {
    const ops: EditOp[] = [];
    for (const key of Object.keys(after)) {
      if (!(key in before)) ops.push({ op: "set", path: [...base, key], value: after[key] });
      else ops.push(...diffToOps(before[key], after[key], [...base, key]));
    }
    for (const key of Object.keys(before)) {
      if (!(key in after)) ops.push({ op: "delete", path: [...base, key] });
    }
    return ops;
  }

  if (Array.isArray(before) && Array.isArray(after) && hasUniqueIds(before) && hasUniqueIds(after)) {
    const beforeIds = before.map((i) => i.id);
    const afterIds = after.map((i) => i.id);
    const kept = beforeIds.filter((id) => afterIds.includes(id));
    const added = afterIds.filter((id) => !beforeIds.includes(id));
    // Incremental edits can only reproduce the new order if kept items keep their order and new ones come last.
    if (same([...kept, ...added], afterIds)) {
      const ops: EditOp[] = [];
      for (const id of beforeIds) if (!afterIds.includes(id)) ops.push({ op: "remove", path: base, id });
      for (const item of after) {
        const old = before.find((b) => b.id === item.id);
        if (old) ops.push(...diffToOps(old, item, [...base, { id: item.id }]));
        else ops.push({ op: "upsert", path: base, value: item });
      }
      return ops;
    }
  }

  return [{ op: "set", path: base, value: after }];
}
