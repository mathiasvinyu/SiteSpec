import type { CanonicalEntityModel, CanonicalFieldGroup, CanonicalField } from '../types/canonical.js';
import { generateGroupKey, toSnakeCase } from '../compiler/naming.js';
import { normalizeField } from './fields.js';
import { normalizeCompoundField } from './compound.js';
import { normalizeRelationshipField } from './relationships.js';

export function normalizeEntityToGroup(rawEntity: any): CanonicalEntityModel {
  const entitySlug = toSnakeCase(rawEntity.slug ?? rawEntity.name ?? rawEntity.id);
  const entityName = rawEntity.label ?? rawEntity.name ?? entitySlug;
  const description = rawEntity.description ?? '';
  const groupKey = generateGroupKey(entitySlug);
  const title = `${entityName} Fields`;

  const rawFields = Array.isArray(rawEntity.fields) ? rawEntity.fields : [];
  const fields: CanonicalField[] = rawFields.map((rf: any) => {
    const rawType = (rf.type ?? 'text').toLowerCase();
    if (rawType === 'group' || rawType === 'repeater') {
      return normalizeCompoundField(rf, entitySlug);
    }
    if (rawType === 'relationship' || rawType === 'post_object' || rawType === 'reference') {
      return normalizeRelationshipField(rf, entitySlug);
    }
    return normalizeField(rf, entitySlug);
  });

  const fieldGroup: CanonicalFieldGroup = {
    key: groupKey,
    title,
    locationRules: [
      [
        {
          param: 'post_type',
          operator: '==',
          value: entitySlug,
        },
      ],
    ],
    fields,
    active: true,
    provenance: {
      generator: '@sitespec/acf-adapter',
      sourceEntity: entitySlug,
    },
  };

  return {
    id: entitySlug,
    name: entityName,
    slug: entitySlug,
    description,
    fieldGroup,
  };
}
