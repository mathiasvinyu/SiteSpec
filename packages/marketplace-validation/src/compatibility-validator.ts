import { CompatibilityConstraint, ValidationIssue } from "@sitespec/marketplace-core";

export class CompatibilityValidator {
  validate(constraint: CompatibilityConstraint, currentEngineVersion = "1.0.0"): ValidationIssue[] {
    const issues: ValidationIssue[] = [];

    if (!constraint.minSiteSpecVersion) {
      issues.push({
        severity: "error",
        rule: "COMPAT_MIN_VERSION_REQUIRED",
        message: "Compatibility constraint must declare minSiteSpecVersion"
      });
      return issues;
    }

    // Simplistic semver check for v1 range
    const [minMajor] = constraint.minSiteSpecVersion.split(".").map(Number);
    const [curMajor] = currentEngineVersion.split(".").map(Number);

    if (minMajor > curMajor) {
      issues.push({
        severity: "error",
        rule: "COMPAT_INCOMPATIBLE_ENGINE_VERSION",
        message: `Asset requires SiteSpec >= ${constraint.minSiteSpecVersion}, but current engine is ${currentEngineVersion}`
      });
    }

    if (!constraint.supportedGenerators || constraint.supportedGenerators.length === 0) {
      issues.push({
        severity: "warning",
        rule: "COMPAT_NO_GENERATORS_DECLARED",
        message: "Asset does not declare any tested generator/adapter targets."
      });
    }

    return issues;
  }
}

