import { ArchitectureBlueprintSchema, type ArchitectureBlueprint } from '../schemas/blueprint.schema.js';
import type { ValidationDiagnostic, ValidationReport } from '../types/index.js';
import { validateReferentialIntegrity } from './rules/referential-integrity.js';
import { validateHierarchyRules } from './rules/hierarchy-rules.js';
import { validateCognitiveLimits } from './rules/cognitive-limits.js';
import { validateJourneyReachability } from './rules/journey-reachability.js';

export class BlueprintValidator {
  public validate(rawBlueprint: unknown): ValidationReport {
    const parseResult = ArchitectureBlueprintSchema.safeParse(rawBlueprint);
    if (!parseResult.success) {
      const structuralErrors: ValidationDiagnostic[] = parseResult.error.errors.map(err => ({
        severity: 'error',
        code: 'ERR_SCHEMA_VALIDATION',
        path: err.path.join('.'),
        message: err.message
      }));

      return {
        isValid: false,
        errors: structuralErrors,
        warnings: []
      };
    }

    const blueprint = parseResult.data as ArchitectureBlueprint;
    const allDiagnostics: ValidationDiagnostic[] = [
      ...validateReferentialIntegrity(blueprint),
      ...validateHierarchyRules(blueprint),
      ...validateCognitiveLimits(blueprint),
      ...validateJourneyReachability(blueprint)
    ];

    const errors = allDiagnostics.filter(d => d.severity === 'error');
    const warnings = allDiagnostics.filter(d => d.severity === 'warning');

    return {
      isValid: errors.length === 0,
      errors,
      warnings
    };
  }
}

