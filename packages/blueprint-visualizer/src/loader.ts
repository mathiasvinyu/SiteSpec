import fs from "node:fs";
import path from "node:path";
import yaml from "yaml";
import { BlueprintCollection, VisualizationContext, ValidationReport } from "@sitespec/visualization-core";
import { applySpecAssessment } from "./governance/spec-assessment.js";

export function loadYamlOrJson(filePath: string): Record<string, unknown> {
  const resolved = path.resolve(filePath);
  if (!fs.existsSync(resolved)) {
    throw new Error(`File does not exist: ${resolved}`);
  }
  const content = fs.readFileSync(resolved, "utf-8");
  try {
    const parsed = yaml.parse(content);
    return Object.freeze(parsed || {});
  } catch (err) {
    throw new Error(`Failed to parse YAML/JSON from ${resolved}: ${err instanceof Error ? err.message : String(err)}`);
  }
}

export function detectAndLoadBlueprints(entryPath: string): BlueprintCollection {
  const resolved = path.resolve(entryPath);
  const stat = fs.statSync(resolved);
  const collection: BlueprintCollection = {};

  if (stat.isDirectory()) {
    const files = fs.readdirSync(resolved);
    for (const f of files) {
      const full = path.join(resolved, f);
      if (f.includes("business") && (f.endsWith(".yaml") || f.endsWith(".yml") || f.endsWith(".json"))) {
        collection.businessProfile = loadYamlOrJson(full);
      } else if (f.includes("architecture") && (f.endsWith(".yaml") || f.endsWith(".yml") || f.endsWith(".json"))) {
        collection.architecture = loadYamlOrJson(full);
      } else if (f.includes("content") && (f.endsWith(".yaml") || f.endsWith(".yml") || f.endsWith(".json"))) {
        collection.contentModel = loadYamlOrJson(full);
      } else if (f.includes("design") && (f.endsWith(".yaml") || f.endsWith(".yml") || f.endsWith(".json"))) {
        collection.designSystem = loadYamlOrJson(full);
      } else if (f.includes("sitespec") && (f.endsWith(".yaml") || f.endsWith(".yml") || f.endsWith(".json"))) {
        collection.siteSpec = loadYamlOrJson(full);
      }
    }
  } else {
    const content = loadYamlOrJson(resolved);
    // Identify kind based on root fields
    if ("business" in content || "profile" in content || "industry" in content) {
      collection.businessProfile = content;
    }
    if ("sitemap" in content || "pages" in content || "navigation" in content) {
      if ("designSystem" in content || "contentModel" in content) {
        collection.siteSpec = content;
        if ("designSystem" in content && typeof content.designSystem === "object") {
          collection.designSystem = content.designSystem as Record<string, unknown>;
        }
        if ("contentModel" in content && typeof content.contentModel === "object") {
          collection.contentModel = content.contentModel as Record<string, unknown>;
        }
        if ("architecture" in content && typeof content.architecture === "object") {
          collection.architecture = content.architecture as Record<string, unknown>;
        } else if ("pages" in content) {
          collection.architecture = { pages: content.pages, navigation: content.navigation };
        }
        if ("business" in content && typeof content.business === "object") {
          collection.businessProfile = content.business as Record<string, unknown>;
        }
      } else {
        collection.architecture = content;
      }
    } else if ("entities" in content || "taxonomies" in content) {
      collection.contentModel = content;
    } else if ("tokens" in content || "colors" in content || "typography" in content) {
      collection.designSystem = content;
    } else {
      collection.siteSpec = content;
    }
  }

  return collection;
}

export function createDefaultValidationReport(blueprints: BlueprintCollection): ValidationReport {
  const presence = createPresenceReport(blueprints);
  return applySpecAssessment(presence, blueprints.siteSpec);
}

/** Presence-only scoring of loaded blueprints; says nothing about validity or approval. */
function createPresenceReport(blueprints: BlueprintCollection): ValidationReport {
  const hasBusiness = Boolean(blueprints.businessProfile);
  const hasArch = Boolean(blueprints.architecture);
  const hasContent = Boolean(blueprints.contentModel);
  const hasDesign = Boolean(blueprints.designSystem);
  const hasSpec = Boolean(blueprints.siteSpec);

  const calcScore = (exists: boolean) => (exists ? 100 : 0);

  return {
    blueprintStatus: "review",
    overallValid: hasArch || hasSpec,
    readyForGeneration: !hasSpec && hasArch && hasContent && hasDesign,
    completeness: {
      businessProfile: { complete: hasBusiness, score: calcScore(hasBusiness), missing: hasBusiness ? [] : ["Business Profile not loaded"] },
      architecture: { complete: hasArch, score: calcScore(hasArch), missing: hasArch ? [] : ["Architecture Blueprint not loaded"] },
      contentModel: { complete: hasContent, score: calcScore(hasContent), missing: hasContent ? [] : ["Content Model not loaded"] },
      designSystem: { complete: hasDesign, score: calcScore(hasDesign), missing: hasDesign ? [] : ["Design System not loaded"] },
      siteSpec: { complete: hasSpec, score: calcScore(hasSpec), missing: hasSpec ? [] : ["Compiled SiteSpec not loaded"] }
    },
    diagnostics: []
  };
}

export function createVisualizationContext(entryPath: string): VisualizationContext {
  const blueprints = detectAndLoadBlueprints(entryPath);
  const validationReport = createDefaultValidationReport(blueprints);
  return {
    id: path.basename(entryPath),
    blueprints,
    validationReport,
    activeView: blueprints.architecture || blueprints.siteSpec ? "sitemap" : "governance"
  };
}

