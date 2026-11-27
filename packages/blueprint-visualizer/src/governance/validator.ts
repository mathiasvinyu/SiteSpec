import { BlueprintCollection, ValidationReport, DiagnosticItem } from "@sitespec/visualization-core";
import { applySpecAssessment } from "./spec-assessment.js";

export function evaluateGovernanceValidation(blueprints: BlueprintCollection): ValidationReport {
  const diagnostics: DiagnosticItem[] = [];

  const hasBusiness = Boolean(blueprints.businessProfile);
  const hasArch = Boolean(blueprints.architecture);
  const hasContent = Boolean(blueprints.contentModel);
  const hasDesign = Boolean(blueprints.designSystem);
  const hasSpec = Boolean(blueprints.siteSpec);

  if (!hasBusiness) {
    diagnostics.push({
      facet: "business",
      level: "warning",
      nodeId: "business-profile",
      message: "Business Profile blueprint not loaded.",
      recommendation: "Run business discovery engine to generate business context."
    });
  }

  if (!hasArch && !hasSpec) {
    diagnostics.push({
      facet: "architecture",
      level: "error",
      nodeId: "architecture-blueprint",
      message: "Architecture Blueprint is missing.",
      recommendation: "Generate information architecture to establish sitemap and routes."
    });
  }

  const scoreFacet = (complete: boolean) => (complete ? 100 : 0);

  const overallValid = (hasArch || hasSpec) && diagnostics.filter((d) => d.level === "error").length === 0;
  const readyForGeneration = !hasSpec && hasArch && hasContent && hasDesign;

  const report: ValidationReport = {
    blueprintStatus: readyForGeneration ? "review" : "draft",
    overallValid,
    readyForGeneration,
    completeness: {
      businessProfile: { complete: hasBusiness, score: scoreFacet(hasBusiness), missing: hasBusiness ? [] : ["Overview", "Goals"] },
      architecture: { complete: hasArch, score: scoreFacet(hasArch), missing: hasArch ? [] : ["Sitemap", "Navigation"] },
      contentModel: { complete: hasContent, score: scoreFacet(hasContent), missing: hasContent ? [] : ["Entities", "Taxonomies"] },
      designSystem: { complete: hasDesign, score: scoreFacet(hasDesign), missing: hasDesign ? [] : ["Tokens", "Palette"] },
      siteSpec: { complete: hasSpec, score: scoreFacet(hasSpec), missing: hasSpec ? [] : ["Compiled SiteSpec"] }
    },
    diagnostics
  };
  return applySpecAssessment(report, blueprints.siteSpec);

}

