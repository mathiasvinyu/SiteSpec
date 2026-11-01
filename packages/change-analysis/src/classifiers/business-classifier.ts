import type { SemanticChange } from '../types.js';

export function classifyBusinessChanges(source: any, target: any, basePath = 'business'): SemanticChange[] {
  const changes: SemanticChange[] = [];
  if (!source && !target) return changes;

  // Objectives
  const srcObjs: any[] = source?.goals || source?.objectives || [];
  const tgtObjs: any[] = target?.goals || target?.objectives || [];
  
  const srcMap = new Map(srcObjs.map((o: any, idx: number) => [o.id || o.name || `obj_${idx}`, o]));
  const tgtMap = new Map(tgtObjs.map((o: any, idx: number) => [o.id || o.name || `obj_${idx}`, o]));

  for (const [id, tgt] of tgtMap.entries()) {
    if (!srcMap.has(id)) {
      changes.push({
        id: `biz_obj_add_${id}`,
        type: 'ADDED',
        category: 'BUSINESS_OBJECTIVE',
        path: `${basePath}.objectives.${id}`,
        identifier: id,
        label: `Objective: ${tgt.name || id}`,
        newValue: tgt
      });
    } else {
      const src = srcMap.get(id);
      if (JSON.stringify(src) !== JSON.stringify(tgt)) {
        changes.push({
          id: `biz_obj_mod_${id}`,
          type: 'MODIFIED',
          category: 'BUSINESS_OBJECTIVE',
          path: `${basePath}.objectives.${id}`,
          identifier: id,
          label: `Objective: ${tgt.name || id}`,
          oldValue: src,
          newValue: tgt
        });
      }
    }
  }

  for (const [id, src] of srcMap.entries()) {
    if (!tgtMap.has(id)) {
      changes.push({
        id: `biz_obj_rem_${id}`,
        type: 'REMOVED',
        category: 'BUSINESS_OBJECTIVE',
        path: `${basePath}.objectives.${id}`,
        identifier: id,
        label: `Objective: ${src.name || id}`,
        oldValue: src
      });
    }
  }

  return changes;
}

