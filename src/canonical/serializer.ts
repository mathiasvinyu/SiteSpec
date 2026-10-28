import YAML from "yaml";
import { SiteSpecV1 } from "../types/sitespec.js";
import { canonicalizeValue, computeContentHash } from "./hash.js";

/**
 * Parses a UTF-8 YAML 1.2 or JSON string into a raw JavaScript object,
 * rejecting duplicate keys or non-object roots.
 */
export function parseSiteSpec(input: string | Record<string, unknown>): Record<string, unknown> {
  if (typeof input === "object" && input !== null && !Array.isArray(input)) {
    return structuredClone(input);
  }
  if (typeof input !== "string") {
    throw new Error("SiteSpec input must be a UTF-8 YAML/JSON string or plain object");
  }
  const trimmed = input.trim();
  if (trimmed.startsWith("{")) {
    const parsed = JSON.parse(trimmed);
    if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
      throw new Error("SiteSpec JSON root must be an object");
    }
    return parsed as Record<string, unknown>;
  }

  const doc = YAML.parseDocument(input, {
    schema: "core",
    uniqueKeys: true,
    strict: true
  });
  if (doc.errors.length > 0) {
    throw new Error(`YAML syntax error: ${doc.errors[0].message}`);
  }
  const jsVal = doc.toJS({ maxAliasCount: 0 });
  if (!jsVal || typeof jsVal !== "object" || Array.isArray(jsVal)) {
    throw new Error("SiteSpec YAML root must be a mapping object");
  }
  return jsVal as Record<string, unknown>;
}

/**
 * Formats a SiteSpec v1 document into deterministic YAML or canonical JSON,
 * updating `metadata.contentHash` automatically.
 */
export function formatSiteSpec(spec: SiteSpecV1, format: "yaml" | "json"): string {
  const clone = structuredClone(spec);
  clone.metadata.contentHash = computeContentHash(clone as unknown as Record<string, unknown>);
  const canonical = canonicalizeValue(clone);

  if (format === "json") {
    return JSON.stringify(canonical, null, 2) + "\n";
  }

  return YAML.stringify(canonical, {
    indent: 2,
    lineWidth: 120
  });
}

