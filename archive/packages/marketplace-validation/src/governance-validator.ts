import { AssetPayload, ValidationIssue } from "@sitespec/marketplace-core";

export class GovernanceValidator {
  validate(payload: AssetPayload): ValidationIssue[] {
    const issues: ValidationIssue[] = [];
    const serialized = JSON.stringify(payload).toLowerCase();

    // Constitution Principle I: Specification Is The Product. No raw code injections allowed.
    if (serialized.includes("<script") || serialized.includes("<?php") || serialized.includes("eval(")) {
      issues.push({
        severity: "error",
        rule: "GOVERNANCE_CODE_INJECTION_PROHIBITED",
        message: "Marketplace asset payload cannot contain executable runtime code scripts or evaluations."
      });
    }

    // Principle IV & V: Framework and CMS Agnostic. Blueprints should avoid hardcoded vendor keywords.
    if (serialized.includes("astro.glob") || serialized.includes("wp_query")) {
      issues.push({
        severity: "warning",
        rule: "GOVERNANCE_VENDOR_LEAKAGE",
        message: "Asset contains implementation adapter constructs. Ensure domain models remain framework-agnostic."
      });
    }

    return issues;
  }
}

