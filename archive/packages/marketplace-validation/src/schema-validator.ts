import { AssetPayload, ValidationIssue } from "@sitespec/marketplace-core";

export class SchemaValidator {
  validate(payload: AssetPayload): ValidationIssue[] {
    const issues: ValidationIssue[] = [];

    if (!payload.manifest || typeof payload.manifest !== "object") {
      issues.push({
        severity: "error",
        rule: "SCHEMA_MANIFEST_REQUIRED",
        message: "Asset payload must contain a valid manifest object"
      });
    }

    if (
      !payload.blueprints &&
      !payload.contentModels &&
      !payload.designTokens &&
      !payload.templates
    ) {
      issues.push({
        severity: "error",
        rule: "SCHEMA_EMPTY_PAYLOAD",
        message: "Asset package must declare at least one specification component"
      });
    }

    return issues;
  }
}

