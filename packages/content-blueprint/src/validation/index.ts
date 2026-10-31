import { SyntacticValidator } from './syntactic-validator.js';
import { validateReferentialIntegrity } from './rules/referential-integrity.js';
import { validateNamingAndTaxonomies } from './rules/naming-rules.js';
import { validateTechnologyLeakage } from './rules/leakage-rules.js';
import type { ContentModelBlueprint, ValidationResult, ValidationError } from '../types/index.js';

export class ContentBlueprintValidator {
  private syntacticValidator = new SyntacticValidator();

  public validate(rawBlueprint: unknown): ValidationResult {
    const warnings: string[] = [];

    // 1. Syntactic validation
    const syntacticResult = this.syntacticValidator.validate(rawBlueprint);
    if (!syntacticResult.isValid) {
      return {
        isValid: false,
        errors: syntacticResult.errors,
        warnings,
      };
    }

    const blueprint = rawBlueprint as ContentModelBlueprint;
    const errors: ValidationError[] = [];

    // 2. Referential integrity validation
    errors.push(...validateReferentialIntegrity(blueprint));

    // 3. Naming and taxonomies validation
    errors.push(...validateNamingAndTaxonomies(blueprint));

    // 4. Technology leakage validation
    errors.push(...validateTechnologyLeakage(blueprint));

    // Optional warnings: Entities without reusable flag, or missing descriptions
    for (const entity of blueprint.entities) {
      if (!entity.description) {
        warnings.push(`Entity "${entity.name}" lacks a descriptive summary.`);
      }
    }

    return {
      isValid: errors.length === 0,
      errors,
      warnings,
    };
  }

  public assertValid(blueprint: unknown): asserts blueprint is ContentModelBlueprint {
    const result = this.validate(blueprint);
    if (!result.isValid) {
      const errorDetails = result.errors.map((e) => `[${e.code}] ${e.path}: ${e.message}`).join('\n');
      throw new Error(`ContentModelBlueprint validation failed:\n${errorDetails}`);
    }
  }
}

export * from './syntactic-validator.js';
export * from './rules/referential-integrity.js';
export * from './rules/naming-rules.js';
export * from './rules/leakage-rules.js';

