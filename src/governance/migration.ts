import { computeContentHash } from "../canonical/hash.js";
import { SiteSpecV1 } from "../types/sitespec.js";
import { validateSiteSpec } from "../validator/index.js";

export interface MigrationStep {
  fromVersion: string;
  toVersion: string;
  description: string;
  transform: (raw: Record<string, unknown>) => Record<string, unknown>;
}

export interface MigrationResult {
  fromVersion: string;
  toVersion: string;
  migratedSpec: SiteSpecV1;
  contentHash: string;
  appliedSteps: string[];
}

const MIGRATION_STEPS: MigrationStep[] = [
  {
    fromVersion: "1.0.0",
    toVersion: "1.1.0",
    description: "Forward-compatible v1.0.0 -> v1.1.0 minor schema upgrade preserving all domain entities and extensions",
    transform: (raw) => {
      const next = structuredClone(raw);
      next.specVersion = "1.1.0";
      return next;
    }
  }
];

/**
 * Deterministically migrates a SiteSpec v1 document forward to a target schema version,
 * preserving all core domain semantics and `extensions` envelopes (`Constitution Section 6.1 & 6.4`).
 */
export function migrateSpec(
  rawSpec: Record<string, unknown>,
  targetVersion = "1.0.0"
): MigrationResult {
  const currentVersion = typeof rawSpec.specVersion === "string" ? rawSpec.specVersion : "1.0.0";
  let working = structuredClone(rawSpec);
  const appliedSteps: string[] = [];

  if (currentVersion !== targetVersion) {
    let curr = currentVersion;
    while (curr !== targetVersion) {
      const step = MIGRATION_STEPS.find((s) => s.fromVersion === curr);
      if (!step) {
        throw new Error(`No registered schema migration path from '${curr}' to '${targetVersion}'`);
      }
      working = step.transform(working);
      appliedSteps.push(`${step.fromVersion} -> ${step.toVersion}: ${step.description}`);
      curr = step.toVersion;
    }
  }

  const newHash = computeContentHash(working);
  if (working.metadata && typeof working.metadata === "object") {
    (working.metadata as Record<string, unknown>).contentHash = newHash;
  }

  const validation = validateSiteSpec(working, { verifyContentHash: true });
  if (!validation.valid || !validation.document) {
    const firstErr = validation.errors[0];
    throw new Error(
      `Migrated specification failed validation at ${firstErr?.path ?? "$"}: ${
        firstErr?.message ?? "Unknown error"
      }`
    );
  }

  return {
    fromVersion: currentVersion,
    toVersion: targetVersion,
    migratedSpec: validation.document,
    contentHash: newHash,
    appliedSteps
  };
}

