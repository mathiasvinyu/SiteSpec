import type { ContentModelBlueprint, ValidationError } from '../../types/index.js';

export function validateReferentialIntegrity(blueprint: ContentModelBlueprint): ValidationError[] {
  const errors: ValidationError[] = [];
  const entityNames = new Set(blueprint.entities.map((e) => e.name));

  // 1. Verify relationships
  for (let i = 0; i < blueprint.relationships.length; i++) {
    const rel = blueprint.relationships[i];

    if (!entityNames.has(rel.source_entity)) {
      errors.push({
        path: `relationships[${i}].source_entity`,
        message: `Source entity "${rel.source_entity}" does not exist in declared entities.`,
        code: 'DANGLING_RELATIONSHIP',
      });
    }

    if (!entityNames.has(rel.target_entity)) {
      errors.push({
        path: `relationships[${i}].target_entity`,
        message: `Target entity "${rel.target_entity}" does not exist in declared entities.`,
        code: 'DANGLING_RELATIONSHIP',
      });
    }

    // Verify source field exists on source entity
    const sourceEnt = blueprint.entities.find((e) => e.name === rel.source_entity);
    if (sourceEnt) {
      const fieldExists = sourceEnt.fields.some((f) => f.key === rel.source_field);
      if (!fieldExists) {
        errors.push({
          path: `relationships[${i}].source_field`,
          message: `Field "${rel.source_field}" does not exist on entity "${rel.source_entity}".`,
          code: 'INVALID_FIELD',
        });
      }
    }

    // If inverse field declared and target entity exists, check inverse field
    if (rel.inverse_field && entityNames.has(rel.target_entity)) {
      const targetEnt = blueprint.entities.find((e) => e.name === rel.target_entity);
      if (targetEnt) {
        const inverseExists = targetEnt.fields.some((f) => f.key === rel.inverse_field);
        if (!inverseExists) {
          errors.push({
            path: `relationships[${i}].inverse_field`,
            message: `Inverse field "${rel.inverse_field}" does not exist on target entity "${rel.target_entity}".`,
            code: 'INVALID_FIELD',
          });
        }
      }
    }
  }

  // 2. Verify reference-type fields point to registered entities
  for (let eIdx = 0; eIdx < blueprint.entities.length; eIdx++) {
    const entity = blueprint.entities[eIdx];
    for (let fIdx = 0; fIdx < entity.fields.length; fIdx++) {
      const field = entity.fields[fIdx];
      if (field.field_type === 'reference') {
        if (!field.target_entity || !entityNames.has(field.target_entity)) {
          errors.push({
            path: `entities[${eIdx}].fields[${fIdx}].target_entity`,
            message: `Reference field "${field.key}" references non-existent target entity "${field.target_entity}".`,
            code: 'DANGLING_RELATIONSHIP',
          });
        }
      }
    }
  }

  // 3. Verify reusable content blocks pointing to bound_entity
  for (let rIdx = 0; rIdx < blueprint.reusable_content.length; rIdx++) {
    const block = blueprint.reusable_content[rIdx];
    if (block.bound_entity && !entityNames.has(block.bound_entity)) {
      errors.push({
        path: `reusable_content[${rIdx}].bound_entity`,
        message: `Reusable block "${block.block_id}" references non-existent bound entity "${block.bound_entity}".`,
        code: 'DANGLING_RELATIONSHIP',
      });
    }
  }

  return errors;
}
