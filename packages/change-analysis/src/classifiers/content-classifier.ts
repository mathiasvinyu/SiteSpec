import type { SemanticChange } from '../types.js';

export function classifyContentChanges(source: any, target: any, basePath = 'content'): SemanticChange[] {
  const changes: SemanticChange[] = [];
  if (!source && !target) return changes;

  // 1. Entities
  const srcEntities: any[] = source?.entities || [];
  const tgtEntities: any[] = target?.entities || [];

  const srcEntityMap = new Map<string, any>();
  const tgtEntityMap = new Map<string, any>();

  srcEntities.forEach((e, idx) => srcEntityMap.set(e.name || e.id || e.slug || `entity_${idx}`, e));
  tgtEntities.forEach((e, idx) => tgtEntityMap.set(e.name || e.id || e.slug || `entity_${idx}`, e));

  for (const [name, tgt] of tgtEntityMap.entries()) {
    if (!srcEntityMap.has(name)) {
      changes.push({
        id: `content_entity_add_${name}`,
        type: 'ADDED',
        category: 'CONTENT_ENTITY',
        path: `${basePath}.entities.${name}`,
        identifier: name,
        label: `Entity: ${name}`,
        newValue: tgt
      });
    } else {
      const src = srcEntityMap.get(name);
      // Entity Field changes
      const srcFields: any[] = src.fields || [];
      const tgtFields: any[] = tgt.fields || [];

      const srcFieldMap = new Map(srcFields.map(f => [f.name || f.id, f]));
      const tgtFieldMap = new Map(tgtFields.map(f => [f.name || f.id, f]));

      for (const [fName, tField] of tgtFieldMap.entries()) {
        if (!srcFieldMap.has(fName)) {
          changes.push({
            id: `content_field_add_${name}_${fName}`,
            type: 'ADDED',
            category: 'CONTENT_FIELD',
            path: `${basePath}.entities.${name}.fields.${fName}`,
            identifier: fName,
            label: `Field: ${name}.${fName}`,
            newValue: tField,
            details: { entityName: name }
          });
        } else {
          const sField = srcFieldMap.get(fName);
          if (JSON.stringify(sField) !== JSON.stringify(tField)) {
            changes.push({
              id: `content_field_mod_${name}_${fName}`,
              type: 'MODIFIED',
              category: 'CONTENT_FIELD',
              path: `${basePath}.entities.${name}.fields.${fName}`,
              identifier: fName,
              label: `Field: ${name}.${fName}`,
              oldValue: sField,
              newValue: tField,
              details: { entityName: name }
            });
          }
        }
      }

      for (const [fName, sField] of srcFieldMap.entries()) {
        if (!tgtFieldMap.has(fName)) {
          changes.push({
            id: `content_field_rem_${name}_${fName}`,
            type: 'REMOVED',
            category: 'CONTENT_FIELD',
            path: `${basePath}.entities.${name}.fields.${fName}`,
            identifier: fName,
            label: `Field: ${name}.${fName}`,
            oldValue: sField,
            details: { entityName: name }
          });
        }
      }
    }
  }

  for (const [name, src] of srcEntityMap.entries()) {
    if (!tgtEntityMap.has(name)) {
      changes.push({
        id: `content_entity_rem_${name}`,
        type: 'REMOVED',
        category: 'CONTENT_ENTITY',
        path: `${basePath}.entities.${name}`,
        identifier: name,
        label: `Entity: ${name}`,
        oldValue: src
      });
    }
  }

  // 2. Relationships
  const srcRels: any[] = source?.relationships || [];
  const tgtRels: any[] = target?.relationships || [];
  const relKey = (r: any) => `${r.from || r.source}_${r.to || r.target}_${r.type || r.cardinality || 'rel'}`;

  const srcRelMap = new Map(srcRels.map(r => [relKey(r), r]));
  const tgtRelMap = new Map(tgtRels.map(r => [relKey(r), r]));

  for (const [key, tgt] of tgtRelMap.entries()) {
    if (!srcRelMap.has(key)) {
      changes.push({
        id: `content_rel_add_${key}`,
        type: 'ADDED',
        category: 'CONTENT_RELATIONSHIP',
        path: `${basePath}.relationships.${key}`,
        identifier: key,
        label: `Relationship: ${tgt.from || tgt.source} ↔ ${tgt.to || tgt.target}`,
        newValue: tgt
      });
    }
  }

  for (const [key, src] of srcRelMap.entries()) {
    if (!tgtRelMap.has(key)) {
      changes.push({
        id: `content_rel_rem_${key}`,
        type: 'REMOVED',
        category: 'CONTENT_RELATIONSHIP',
        path: `${basePath}.relationships.${key}`,
        identifier: key,
        label: `Relationship: ${src.from || src.source} ↔ ${src.to || src.target}`,
        oldValue: src
      });
    }
  }

  return changes;
}

