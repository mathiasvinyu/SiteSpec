import type { CanonicalCompoundField, CanonicalField } from '../types/canonical.js';
import { generateFieldKey, sanitizeFieldName } from '../compiler/naming.js';
import { normalizeField } from './fields.js';

export function normalizeCompoundField(
  rawField: any,
  entitySlug: string,
  parentSlug?: string,
  currentDepth = 1,
  parentType?: string
): CanonicalCompoundField {
  if (currentDepth > 2) {
    throw new Error(
      `Compound field '${rawField.name}' exceeds maximum permitted nesting depth of 2.`
    );
  }

  const rawType = (rawField.type ?? 'group').toLowerCase() as 'group' | 'repeater';
  if (parentType === 'repeater' && rawType === 'repeater') {
    throw new Error(
      `Nested repeaters (repeater inside repeater) are not permitted in v1 for field '${rawField.name}'.`
    );
  }

  const fieldName = sanitizeFieldName(rawField.name ?? rawField.id, entitySlug);
  const key = generateFieldKey(entitySlug, fieldName, parentSlug);
  const label = rawField.label ?? rawField.name ?? fieldName;
  const instructions = rawField.description ?? rawField.instructions ?? '';
  const required = Boolean(rawField.required);

  const rawSubFields = Array.isArray(rawField.fields ?? rawField.subFields ?? rawField.sub_fields)
    ? rawField.fields ?? rawField.subFields ?? rawField.sub_fields
    : [];

  const subFields: CanonicalField[] = rawSubFields.map((sub: any) => {
    const subType = (sub.type ?? 'text').toLowerCase();
    if (subType === 'group' || subType === 'repeater') {
      return normalizeCompoundField(sub, entitySlug, fieldName, currentDepth + 1, rawType);
    }
    return normalizeField(sub, entitySlug, fieldName);
  });

  return {
    key,
    name: fieldName,
    label,
    type: rawType,
    instructions,
    required,
    subFields,
    min: rawField.min ?? rawField.minRows ?? rawField.min_rows,
    max: rawField.max ?? rawField.maxRows ?? rawField.max_rows,
    layout: rawField.layout ?? (rawType === 'repeater' ? 'table' : 'block'),
    buttonLabel: rawField.buttonLabel ?? rawField.button_label ?? 'Add Row',
  };
}

