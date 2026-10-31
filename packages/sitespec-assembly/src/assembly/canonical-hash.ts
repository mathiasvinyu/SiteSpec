import { createHash } from 'node:crypto';

/**
 * Deterministically sorts object keys recursively.
 */
export function canonicalizeJson(obj: unknown): unknown {
  if (obj === null || typeof obj !== 'object') {
    return obj;
  }

  if (Array.isArray(obj)) {
    return obj.map(canonicalizeJson);
  }

  const sortedKeys = Object.keys(obj as Record<string, unknown>).sort();
  const sortedObj: Record<string, unknown> = {};

  for (const key of sortedKeys) {
    sortedObj[key] = canonicalizeJson((obj as Record<string, unknown>)[key]);
  }

  return sortedObj;
}

/**
 * Serializes an object to deterministic, canonical JSON string (sorted keys, 2 spaces).
 */
export function stringifyCanonicalJson(obj: unknown): string {
  const canonical = canonicalizeJson(obj);
  return JSON.stringify(canonical, null, 2);
}

/**
 * Computes a SHA-256 hash of an object using its deterministic canonical JSON representation.
 */
export function computeCanonicalHash(obj: unknown): string {
  const canonicalString = stringifyCanonicalJson(obj);
  return createHash('sha256').update(canonicalString, 'utf8').digest('hex');
}

