import type { ContentModelBlueprint, ValidationError } from '../../types/index.js';

export function validateNamingAndTaxonomies(blueprint: ContentModelBlueprint): ValidationError[] {
  const errors: ValidationError[] = [];
  const seenEntityNames = new Set<string>();

  // 1. Entity uniqueness & fields uniqueness
  for (let eIdx = 0; eIdx < blueprint.entities.length; eIdx++) {
    const entity = blueprint.entities[eIdx];
    if (seenEntityNames.has(entity.name)) {
      errors.push({
        path: `entities[${eIdx}].name`,
        message: `Duplicate entity identifier "${entity.name}".`,
        code: 'DUPLICATE_KEY',
      });
    }
    seenEntityNames.add(entity.name);

    // Verify primary_field exists
    const hasPrimary = entity.fields.some((f) => f.key === entity.primary_field);
    if (!hasPrimary) {
      errors.push({
        path: `entities[${eIdx}].primary_field`,
        message: `Entity "${entity.name}" specifies primary_field "${entity.primary_field}" which does not exist in its fields.`,
        code: 'INVALID_FIELD',
      });
    }

    // Check unique field keys within entity
    const seenFieldKeys = new Set<string>();
    for (let fIdx = 0; fIdx < entity.fields.length; fIdx++) {
      const field = entity.fields[fIdx];
      if (seenFieldKeys.has(field.key)) {
        errors.push({
          path: `entities[${eIdx}].fields[${fIdx}].key`,
          message: `Duplicate field key "${field.key}" on entity "${entity.name}".`,
          code: 'DUPLICATE_KEY',
        });
      }
      seenFieldKeys.add(field.key);
    }
  }

  // 2. Taxonomy uniqueness & entity associations
  const seenTaxonomyNames = new Set<string>();
  for (let tIdx = 0; tIdx < blueprint.taxonomies.length; tIdx++) {
    const taxonomy = blueprint.taxonomies[tIdx];
    if (seenTaxonomyNames.has(taxonomy.name)) {
      errors.push({
        path: `taxonomies[${tIdx}].name`,
        message: `Duplicate taxonomy identifier "${taxonomy.name}".`,
        code: 'DUPLICATE_KEY',
      });
    }
    seenTaxonomyNames.add(taxonomy.name);

    for (const assocEntity of taxonomy.associated_entities) {
      if (!seenEntityNames.has(assocEntity)) {
        errors.push({
          path: `taxonomies[${tIdx}].associated_entities`,
          message: `Taxonomy "${taxonomy.name}" references non-existent entity "${assocEntity}".`,
          code: 'ORPHAN_TAXONOMY',
        });
      }
    }
  }

  // 3. Verify taxonomy_reference fields point to valid taxonomies
  for (let eIdx = 0; eIdx < blueprint.entities.length; eIdx++) {
    const entity = blueprint.entities[eIdx];
    for (let fIdx = 0; fIdx < entity.fields.length; fIdx++) {
      const field = entity.fields[fIdx];
      if (field.field_type === 'taxonomy_reference') {
        if (!field.target_taxonomy || !seenTaxonomyNames.has(field.target_taxonomy)) {
          errors.push({
            path: `entities[${eIdx}].fields[${fIdx}].target_taxonomy`,
            message: `Field "${field.key}" references non-existent taxonomy "${field.target_taxonomy}".`,
            code: 'ORPHAN_TAXONOMY',
          });
        }
      }
    }
  }

  return errors;
}

