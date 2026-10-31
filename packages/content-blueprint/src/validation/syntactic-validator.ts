import { ContentModelBlueprintSchema } from '../schemas/blueprint.schema.js';
import type { ValidationError } from '../types/index.js';

export class SyntacticValidator {
  public validate(rawBlueprint: unknown): { isValid: boolean; errors: ValidationError[] } {
    const parseResult = ContentModelBlueprintSchema.safeParse(rawBlueprint);
    if (parseResult.success) {
      return { isValid: true, errors: [] };
    }

    const errors: ValidationError[] = parseResult.error.issues.map((issue) => ({
      path: issue.path.join('.') || '$',
      message: issue.message,
      code: 'SYNTACTIC_ERROR',
    }));

    return { isValid: false, errors };
  }
}

