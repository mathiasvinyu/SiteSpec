import type { RelationshipDefinition, WordPressAdapterOptions } from '../types.js';
import { toSnakeCase } from '../utils/formatting.js';

export function normalizeRelationships(
  entities: any[] = [],
  taxonomies: any[] = [],
  cptMap: Map<string, string>,
  options?: WordPressAdapterOptions
): RelationshipDefinition[] {
  const relationships: RelationshipDefinition[] = [];

  for (const entity of entities) {
    const sourceKey = cptMap.get(entity.id) || toSnakeCase(entity.name || entity.id);

    // 1. Parent-child relationships (same-type hierarchy)
    if (entity.hierarchical) {
      relationships.push({
        kind: 'parent-child',
        sourceEntityKey: sourceKey,
        targetEntityKey: sourceKey,
        cardinality: 'one-to-many'
      });
    }

    // 2. Cross-entity references in fields (entity reference / one-to-many)
    const fields = entity.fields || entity.schema?.properties || {};
    const fieldEntries = Array.isArray(fields)
      ? fields
      : Object.entries(fields).map(([name, def]: [string, any]) => ({ name, ...def }));

    for (const field of fieldEntries) {
      const fieldType = field.type || '';
      const isEntityRef = field.referenceEntity || field.targetEntity || fieldType === 'entity-reference' || fieldType === 'relation';

      if (isEntityRef) {
        const targetEntity = field.referenceEntity || field.targetEntity || field.target;
        const targetKey = cptMap.get(targetEntity) || toSnakeCase(targetEntity);
        const isMultiple = field.multiple === true || field.type === 'array' || fieldType.includes('list');
        const rawMetaKey = toSnakeCase(field.name || field.id);
        const metaKey = options?.prefix ? `${options.prefix}_${rawMetaKey}` : rawMetaKey;

        relationships.push({
          kind: 'post-meta-reference',
          sourceEntityKey: sourceKey,
          targetEntityKey: targetKey,
          cardinality: isMultiple ? 'one-to-many' : 'one-to-one',
          metaKey,
          metaSchema: {
            type: isMultiple ? 'array' : 'integer',
            itemsType: isMultiple ? 'integer' : undefined,
            description: `Reference to related ${targetKey} post ID(s)`
          }
        });
      }
    }
  }

  // 3. Categorical Many-to-Many relationships via Taxonomies
  for (const tax of taxonomies) {
    const appliesTo = tax.appliesTo ?? tax.entities ?? [];
    if (appliesTo.length > 0) {
      for (const entRef of appliesTo) {
        const entKey = cptMap.get(entRef) || toSnakeCase(entRef);
        relationships.push({
          kind: 'taxonomy',
          sourceEntityKey: entKey,
          taxonomyKey: toSnakeCase(tax.name || tax.id),
          cardinality: 'many-to-many'
        });
      }
    }
  }

  return relationships;
}

