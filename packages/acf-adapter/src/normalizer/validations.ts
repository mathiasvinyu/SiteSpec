/**
 * Validation normalizer and constraint mapper for SiteSpec to Canonical IR.
 */

export interface ValidationConstraints {
  required?: boolean;
  minLength?: number;
  maxLength?: number;
  min?: number;
  max?: number;
  step?: number;
  minItems?: number;
  maxItems?: number;
}

export function transformValidationRules(rawField: any): ValidationConstraints {
  return {
    required: Boolean(rawField.required),
    minLength: rawField.minLength ?? rawField.min_length,
    maxLength: rawField.maxLength ?? rawField.max_length,
    min: rawField.min ?? rawField.minItems,
    max: rawField.max ?? rawField.maxItems,
    step: rawField.step,
  };
}

export function validateChoicesNotEmpty(fieldName: string, choices: Record<string, string>): void {
  if (!choices || Object.keys(choices).length === 0) {
    throw new Error(`Select field '${fieldName}' must declare at least one option.`);
  }
}

