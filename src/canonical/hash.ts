import crypto from "node:crypto";

/**
 * Recursively sorts object keys lexicographically and normalizes strings to NFC
 * to produce a deterministic RFC 8785-style canonical JSON representation.
 */
export function canonicalizeValue(value: unknown): unknown {
  if (value === null || value === undefined) {
    return value;
  }
  if (typeof value === "string") {
    return value.normalize("NFC");
  }
  if (Array.isArray(value)) {
    return value.map((item) => canonicalizeValue(item));
  }
  if (typeof value === "object") {
    const obj = value as Record<string, unknown>;
    const sortedKeys = Object.keys(obj).sort();
    const result: Record<string, unknown> = {};
    for (const key of sortedKeys) {
      if (obj[key] !== undefined) {
        result[key] = canonicalizeValue(obj[key]);
      }
    }
    return result;
  }
  return value;
}

/**
 * Strips volatile metadata fields (`metadata.contentHash`, `metadata.updatedAt`, `metadata.approval.approvedAt`)
 * before hashing so content-addressed snapshots are invariant to signing/save timestamps.
 */
export function prepareSpecForHashing(spec: Record<string, unknown>): Record<string, unknown> {
  const clone = structuredClone(spec);
  if (clone.metadata && typeof clone.metadata === "object" && !Array.isArray(clone.metadata)) {
    const meta = { ...(clone.metadata as Record<string, unknown>) };
    delete meta.contentHash;
    delete meta.updatedAt;
    if (meta.approval && typeof meta.approval === "object" && !Array.isArray(meta.approval)) {
      const approval = { ...(meta.approval as Record<string, unknown>) };
      delete approval.approvedAt;
      meta.approval = approval;
    }
    clone.metadata = meta;
  }
  return clone;
}

/**
 * Computes the deterministic SHA-256 content hash (`sha256:<64-hex>`) of a SiteSpec document.
 */
export function computeContentHash(spec: unknown): string {
  if (!spec || typeof spec !== "object" || Array.isArray(spec)) {
    throw new Error("Cannot compute content hash of non-object specification");
  }
  const prepared = prepareSpecForHashing(spec as Record<string, unknown>);
  const canonicalObj = canonicalizeValue(prepared);
  const canonicalJson = JSON.stringify(canonicalObj);
  const hex = crypto.createHash("sha256").update(canonicalJson, "utf8").digest("hex");
  return `sha256:${hex}`;
}

