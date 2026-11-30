import { computeContentHash, deriveTraceability, validateSiteSpec, findPlaceholders, tallyStrings, TraceabilityReport } from "@sitespec/core";
import { DiagnosticItem, FacetCompleteness, GateCheck, ValidationReport } from "@sitespec/visualization-core";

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
  /** Paths of strings that still contain a TODO placeholder. */
  placeholderPaths: string[];
  /** The generation gate's rules, each with its current state. */
  gateChecks: GateCheck[];
  /** How finished each part of the spec is, from the share of its text that is not placeholder. */
  facets: Record<"businessProfile" | "architecture" | "contentModel" | "designSystem", FacetCompleteness>;
}

function facetFor(name: string, section: unknown): FacetCompleteness {
  const { strings, placeholders } = tallyStrings(section);
  if (strings === 0) {
    return { complete: false, score: 0, missing: [`${name} is empty`], detail: "Nothing defined" };
  }
  const paths = findPlaceholders(section).slice(0, 5);
  return {
    complete: placeholders === 0,
    // Floor, so only a section with no placeholders at all can read 100.
    score: Math.floor((100 * (strings - placeholders)) / strings),
    missing: paths,
    detail: placeholders === 0 ? undefined : `${placeholders} TODO placeholder${placeholders === 1 ? "" : "s"}`
  };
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

  const placeholderPaths = findPlaceholders(spec);
  const approved = metadata.status === "approved" && Boolean(approval && approval.approvedBy && approval.approvedAt);
  const gateChecks: GateCheck[] = [
    {
      id: "validation",
      label: "Passes validation",
      pass: result.valid,
      detail: `${result.errors.length} error${result.errors.length === 1 ? "" : "s"}, ${result.warnings.length} warning${result.warnings.length === 1 ? "" : "s"}`
    },
    {
      id: "approval",
      label: "Approved with sign-off",
      pass: approved,
      detail: approved ? `Approved by ${String(approval?.approvedBy)}` : `Status is ${String(metadata.status ?? "unset")}; no sign-off recorded`
    },
    {
      id: "hash",
      label: "Content hash matches the content",
      pass: storedHash === contentHash,
      detail: storedHash === contentHash ? "Verified" : storedHash ? "Edited since the hash was stamped" : "No hash stamped"
    },
    {
      id: "placeholders",
      label: "No TODO placeholders left",
      pass: placeholderPaths.length === 0,
      detail: placeholderPaths.length === 0 ? "None" : `${placeholderPaths.length} remaining`
    }
  ];

  return {
    placeholderPaths,
    gateChecks,
    facets: {
      businessProfile: facetFor("Business profile", spec.business),
      architecture: facetFor("Architecture", { pages: spec.pages, navigation: spec.navigation }),
      contentModel: facetFor("Content model", spec.contentModel),
      designSystem: facetFor("Design system", spec.designSystem)
    },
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
  const placeholderDiagnostics: DiagnosticItem[] =
    a.placeholderPaths.length === 0
      ? []
      : [
          {
            facet: "sitespec",
            level: "warning",
            nodeId: a.placeholderPaths[0],
            message: `${a.placeholderPaths.length} unresolved TODO placeholder(s). An approved build is refused until they are replaced.`,
            recommendation: "Replace each TODO, or build a preview with --draft."
          }
        ];
  const overall = tallyStrings(spec);
  const siteSpecDone = a.valid && a.placeholderPaths.length === 0;
  const overallScore = overall.strings === 0 ? 0 : Math.floor((100 * (overall.strings - overall.placeholders)) / overall.strings);
  return {
    ...report,
    blueprintStatus: a.lifecycle,
    overallValid: a.valid,
    readyForGeneration: a.readyForGeneration,
    completeness: {
      ...a.facets,
      siteSpec: {
        complete: siteSpecDone,
        score: a.valid ? overallScore : 0,
        missing: a.valid ? a.placeholderPaths.slice(0, 5) : a.diagnostics.filter((d) => d.level === "error").slice(0, 5).map((d) => d.message),
        detail: a.valid ? (siteSpecDone ? undefined : "Valid, but unfinished") : "Fails validation"
      }
    },
    diagnostics: [...report.diagnostics, ...a.diagnostics, ...placeholderDiagnostics],
    gateChecks: a.gateChecks
  };
}
