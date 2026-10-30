import type { CanonicalRelationshipField } from '../types/canonical.js';
import { generateFieldKey, sanitizeFieldName, toSnakeCase } from '../compiler/naming.js';

export function normalizeRelationshipField(
  rawField: any,
  entitySlug: string,
  parentSlug?: string
): CanonicalRelationshipField {
  const fieldName = sanitizeFieldName(rawField.name ?? rawField.id, entitySlug);
  const key = generateFieldKey(entitySlug, fieldName, parentSlug);
  const label = rawField.label ?? rawField.name ?? fieldName;
  const instructions = rawField.description ?? rawField.instructions ?? '';
  const required = Boolean(rawField.required);

  const rawCardinality = rawField.cardinality ?? (rawField.multiple ? 'many' : 'one');
  let cardinality: 'one_to_one' | 'one_to_many' | 'many_to_many' = 'many_to_many';
  if (rawCardinality === 'one' || rawCardinality === 'one_to_one' || rawCardinality === 'single') {
    cardinality = 'one_to_one';
  } else if (rawCardinality === 'one_to_many') {
    cardinality = 'one_to_many';
  }

  // Target post types
  const rawTarget = rawField.target ?? rawField.targetEntity ?? rawField.entity ?? rawField.post_type ?? [];
  const targetPostTypes: string[] = Array.isArray(rawTarget)
    ? rawTarget.map((t) => toSnakeCase(String(t)))
    : typeof rawTarget === 'string' && rawTarget.length > 0
    ? [toSnakeCase(rawTarget)]
    : [];

  const type = cardinality === 'one_to_one' ? 'post_object' : 'relationship';

  return {
    key,
    name: fieldName,
    label,
    type,
    instructions,
    required,
    targetPostTypes,
    cardinality,
    min: rawField.min ?? rawField.minItems,
    max: cardinality === 'one_to_one' ? 1 : rawField.max ?? rawField.maxItems,
    returnFormat: rawField.returnFormat ?? 'id',
  };
}

