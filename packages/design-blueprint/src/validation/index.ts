import { validateSyntactic, type SyntacticValidationResult } from "./syntactic-validator.js";
import { validateSemantic, type SemanticValidationResult } from "./semantic-validator.js";
import { validateTechnologyLeakage, type LeakageValidationResult } from "./leakage-validator.js";
import type { DesignSystemBlueprint } from "../schemas/blueprint.schema.js";

export * from "./contrast-validator.js";
export * from "./syntactic-validator.js";
export * from "./semantic-validator.js";
export * from "./leakage-validator.js";

export interface FullValidationResult {
  valid: boolean;
  syntactic: SyntacticValidationResult;
  semantic?: SemanticValidationResult;
  leakage?: LeakageValidationResult;
}

export class DesignBlueprintValidator {
  validateSyntactic(input: unknown): SyntacticValidationResult {
    return validateSyntactic(input);
  }

  validateSemantic(blueprint: DesignSystemBlueprint): SemanticValidationResult {
    return validateSemantic(blueprint);
  }

  validateLeakage(blueprint: unknown): LeakageValidationResult {
    return validateTechnologyLeakage(blueprint);
  }

  validate(input: unknown): FullValidationResult {
    const syntactic = this.validateSyntactic(input);
    if (!syntactic.valid || !syntactic.data) {
      return {
        valid: false,
        syntactic,
      };
    }

    const semantic = this.validateSemantic(syntactic.data);
    const leakage = this.validateLeakage(syntactic.data);

    return {
      valid: syntactic.valid && semantic.valid && leakage.valid,
      syntactic,
      semantic,
      leakage,
    };
  }
}

