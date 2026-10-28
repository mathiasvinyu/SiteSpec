import { computeContentHash } from "../canonical/hash.js";
import { parseSiteSpec } from "../canonical/serializer.js";
import { ValidationDiagnostic, ValidationResult } from "../types/sitespec.js";
import { runStage1SyntacticValidation } from "./stage1-syntactic.js";
import { runStage2ReferentialValidation } from "./stage2-referential.js";
import { runStage3ConsistencyValidation } from "./stage3-consistency.js";

export interface ValidateSiteSpecOptions {
  /**
   * When true, verifies that `metadata.contentHash` matches the computed SHA-256
   * canonical digest of the document.
   */
  verifyContentHash?: boolean;
}

export function validateSiteSpec(
  input: string | Record<string, unknown>,
  options: ValidateSiteSpecOptions = {}
): ValidationResult {
  let rawObj: Record<string, unknown>;
  try {
    rawObj = parseSiteSpec(input);
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err);
    return {
      valid: false,
      readyForGeneration: false,
      errors: [
        {
          code: "VAL-SYN-001",
          stage: "VAL-SYN",
          severity: "error",
          path: "$",
          message
        }
      ],
      warnings: []
    };
  }

  const allDiagnostics: ValidationDiagnostic[] = [];
  const computedContentHash = computeContentHash(rawObj);

  // Stage 1: Structural & Syntactic Validation (VAL-SYN)
  const stage1 = runStage1SyntacticValidation(rawObj);
  allDiagnostics.push(...stage1.diagnostics);

  const doc = stage1.document;
  if (doc) {
    // Stage 2: Referential Integrity Validation (VAL-REF)
    const stage2Diagnostics = runStage2ReferentialValidation(doc);
    allDiagnostics.push(...stage2Diagnostics);

    // Stage 3: Domain Consistency & Semantic Validation (VAL-CON)
    const stage3Diagnostics = runStage3ConsistencyValidation(doc);
    allDiagnostics.push(...stage3Diagnostics);

    // Verify contentHash if requested or if status === "approved" and verifyContentHash !== false
    if (options.verifyContentHash && doc.metadata.contentHash !== computedContentHash) {
      allDiagnostics.push({
        code: "VAL-CON-001",
        stage: "VAL-CON",
        severity: "error",
        path: "$.metadata.contentHash",
        message: `metadata.contentHash ('${doc.metadata.contentHash}') does not match computed canonical SHA-256 digest ('${computedContentHash}')`,
        suggestion: `Run 'sitespec hash <file> --write' or update metadata.contentHash to '${computedContentHash}'`
      });
    }
  }

  const errors = allDiagnostics.filter((d) => d.severity === "error");
  const warnings = allDiagnostics.filter((d) => d.severity === "warning");
  const valid = errors.length === 0 && doc !== undefined;

  const isApprovedWithSignoff =
    doc !== undefined &&
    doc.metadata.status === "approved" &&
    Boolean(doc.metadata.approval?.approvedBy) &&
    Boolean(doc.metadata.approval?.approvedAt) &&
    (!options.verifyContentHash || doc.metadata.contentHash === computedContentHash);

  return {
    valid,
    readyForGeneration: valid && isApprovedWithSignoff,
    computedContentHash,
    errors,
    warnings,
    document: doc
  };
}

