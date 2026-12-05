import { AssetPayload, CompatibilityConstraint, ValidationReport } from "@sitespec/marketplace-core";
import { SchemaValidator } from "./schema-validator.js";
import { GovernanceValidator } from "./governance-validator.js";
import { CompatibilityValidator } from "./compatibility-validator.js";

export class MarketplaceValidator {
  private schemaValidator = new SchemaValidator();
  private governanceValidator = new GovernanceValidator();
  private compatibilityValidator = new CompatibilityValidator();

  validate(
    payload: AssetPayload,
    compatibility: CompatibilityConstraint,
    engineVersion = "1.0.0"
  ): ValidationReport {
    const schemaIssues = this.schemaValidator.validate(payload);
    const governanceIssues = this.governanceValidator.validate(payload);
    const compatIssues = this.compatibilityValidator.validate(compatibility, engineVersion);

    const allIssues = [...schemaIssues, ...governanceIssues, ...compatIssues];
    const errors = allIssues.filter((i) => i.severity === "error");

    const schemaValid = schemaIssues.filter((i) => i.severity === "error").length === 0;
    const governanceValid = governanceIssues.filter((i) => i.severity === "error").length === 0;
    const compatibilityValid = compatIssues.filter((i) => i.severity === "error").length === 0;

    const passed = errors.length === 0;
    const score = passed ? (allIssues.length === 0 ? 100 : 85) : 30;

    return {
      passed,
      score,
      schemaValid,
      governanceValid,
      compatibilityValid,
      issues: allIssues
    };
  }
}

