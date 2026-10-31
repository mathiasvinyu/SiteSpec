import type { ContentModelBlueprint, ValidationError } from '../../types/index.js';

// Patterns that violate CMS-agnostic or framework-agnostic principles
const FORBIDDEN_LEAKAGE_PATTERNS = [
  /\bpost_type\b/i,
  /\bwp_[a-z0-9_]+\b/i,
  /\bfield_[a-f0-9]{13}\b/i, // ACF field key pattern
  /\bgroup_[a-f0-9]{13}\b/i, // ACF group key pattern
  /\bgraphql\b/i,
  /\bastro\b/i,
  /\breact\b/i,
];

export function validateTechnologyLeakage(blueprint: ContentModelBlueprint): ValidationError[] {
  const errors: ValidationError[] = [];

  const serialized = JSON.stringify(blueprint);

  for (const pattern of FORBIDDEN_LEAKAGE_PATTERNS) {
    if (pattern.test(serialized)) {
      errors.push({
        path: '$',
        message: `Technology leakage detected: spec matches forbidden pattern ${pattern.toString()}`,
        code: 'LEAKAGE_DETECTED',
      });
    }
  }

  return errors;
}

