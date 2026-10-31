import { DesignSystemBlueprintSchema, type DesignSystemBlueprint } from "../schemas/blueprint.schema.js";

export interface SyntacticValidationError {
  path: string;
  message: string;
  code: string;
}

export interface SyntacticValidationResult {
  valid: boolean;
  errors: SyntacticValidationError[];
  data?: DesignSystemBlueprint;
}

export function validateSyntactic(input: unknown): SyntacticValidationResult {
  const parseResult = DesignSystemBlueprintSchema.safeParse(input);

  if (!parseResult.success) {
    const errors: SyntacticValidationError[] = parseResult.error.issues.map((issue) => ({
      path: issue.path.join("."),
      message: issue.message,
      code: issue.code,
    }));

    return {
      valid: false,
      errors,
    };
  }

  return {
    valid: true,
    errors: [],
    data: parseResult.data,
  };
}

