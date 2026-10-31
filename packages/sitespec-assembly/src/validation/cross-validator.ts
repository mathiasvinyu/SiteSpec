import type { BlueprintBundle } from '../types/bundle.js';
import type { CrossValidationResult, ValidationDiagnostic } from '../types/diagnostics.js';
import { validateEntityReferences } from './entity-references.validator.js';
import { validateRouteCollisions } from './route-collisions.validator.js';
import { validateTokenReferences } from './token-references.validator.js';

export class CrossValidator {
  validate(bundle: BlueprintBundle): CrossValidationResult {
    const diagnostics: ValidationDiagnostic[] = [
      ...validateEntityReferences(bundle),
      ...validateRouteCollisions(bundle),
      ...validateTokenReferences(bundle),
    ];

    const errorCount = diagnostics.filter((d) => d.severity === 'error').length;

    const pagesChecked = bundle.architectureBlueprint?.pages?.length || 0;
    const entitiesChecked = bundle.contentModelBlueprint?.entities?.length || 0;
    const tokensChecked = Object.keys(bundle.designSystemBlueprint?.tokens?.colors?.palette || {}).length;
    const routesChecked = pagesChecked;

    return {
      valid: errorCount === 0,
      diagnostics,
      stats: {
        pagesChecked,
        entitiesChecked,
        tokensChecked,
        routesChecked,
      },
    };
  }
}

