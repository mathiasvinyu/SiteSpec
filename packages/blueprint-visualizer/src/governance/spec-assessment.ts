import { computeContentHash, deriveTraceability, validateSiteSpec, TraceabilityReport } from "@sitespec/core";
import { DiagnosticItem, ValidationReport } from "@sitespec/visualization-core";

export type LifecycleView = ValidationReport["blueprintStatus"];

export interface SpecAssessment {
  /** Result of the real three-stage validator, including the content-hash check. */
  valid: boolean;
  /** Valid, lifecycle status approved, sign-off recorded and hash matching. */
  readyForGeneration: boolean;
  errorCount: number;
  warningCount: number;
  diagnostics: DiagnosticItem[];
  contentHash: string;
  storedHash?: string;
  hashMatches: boolean;
  /** Lifecycle as recorded in metadata.status, mapped to the visualizer vocabulary. */
  lifecycle: LifecycleView;
  recordedApproval?: { approvedBy: string; approvedAt: string };
  traceability: TraceabilityReport;
}

const LIFECYCLE: Record<string, LifecycleView> = {
  draft: "draft",
  in_review: "review",
  approved: "approved",
  archived: "archived"
};

function toDiagnostic(d: { severity: "error" | "warning"; code: string; path: string; message: string; suggestion?: string }): DiagnosticItem {
  return {
    facet: "sitespec",
    level: d.severity,
    nodeId: d.path,
    message: `[${d.code}] ${d.message}`,
    recommendation: d.suggestion
  };
}

/**
 * Assesses a loaded SiteSpec with the real validator. Nothing here infers
 * approval from the mere presence of a document.
 */
export function assessSiteSpec(spec: Record<string, unknown>): SpecAssessment {
  const result = validateSiteSpec(spec as Record<string, unknown>, { verifyContentHash: true });
  const metadata = (typeof spec.metadata === "object" && spec.metadata !== null ? spec.metadata : {}) as Record<string, unknown>;
  const storedHash = typeof metadata.contentHash === "string" ? metadata.contentHash : undefined;
  const contentHash = computeContentHash(spec);
  const approval = metadata.approval as { approvedBy?: unknown; approvedAt?: unknown } | undefined;

  // A document that fails validation never reports a lifecycle beyond draft.
  const recorded = typeof metadata.status === "string" ? LIFECYCLE[metadata.status] : undefined;
  const lifecycle: LifecycleView = result.valid && recorded ? recorded : "draft";

  return {
    valid: result.valid,
    readyForGeneration: result.readyForGeneration,
    errorCount: result.errors.length,
    warningCount: result.warnings.length,
    diagnostics: [...result.errors, ...result.warnings].map(toDiagnostic),
    contentHash,
    storedHash,
    hashMatches: storedHash === contentHash,
    lifecycle,
    recordedApproval:
      approval && typeof approval.approvedBy === "string" && typeof approval.approvedAt === "string"
        ? { approvedBy: approval.approvedBy, approvedAt: approval.approvedAt }
        : undefined,
    traceability: deriveTraceability(spec)
  };
}

/** Overlays the real assessment onto a presence-based report. */
export function applySpecAssessment(report: ValidationReport, spec: Record<string, unknown> | undefined): ValidationReport {
  if (!spec) return report;
  const a = assessSiteSpec(spec);
  return {
    ...report,
    blueprintStatus: a.lifecycle,
    overallValid: a.valid,
    readyForGeneration: a.readyForGeneration,
    completeness: {
      ...report.completeness,
      siteSpec: {
        complete: a.valid,
        score: a.valid ? 100 : 0,
        missing: a.valid ? [] : a.diagnostics.filter((d) => d.level === "error").slice(0, 5).map((d) => d.message)
      }
    },
    diagnostics: [...report.diagnostics, ...a.diagnostics]
  };
}
