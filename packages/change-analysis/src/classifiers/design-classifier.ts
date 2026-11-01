import type { SemanticChange } from '../types.js';

export function classifyDesignChanges(source: any, target: any, basePath = 'design'): SemanticChange[] {
  const changes: SemanticChange[] = [];
  if (!source && !target) return changes;

  // 1. Tokens (Colors, Typography, Spacing)
  const srcTokens = source?.tokens || source?.theme || {};
  const tgtTokens = target?.tokens || target?.theme || {};

  function scanTokens(sTokens: any, tTokens: any, subPath: string) {
    const allKeys = Array.from(new Set([...Object.keys(sTokens || {}), ...Object.keys(tTokens || {})]));
    for (const k of allKeys) {
      const sVal = sTokens?.[k];
      const tVal = tTokens?.[k];
      const tokenPath = `${subPath}.${k}`;

      if (typeof sVal === 'object' && typeof tVal === 'object' && sVal !== null && tVal !== null) {
        scanTokens(sVal, tVal, tokenPath);
      } else if (sVal === undefined && tVal !== undefined) {
        changes.push({
          id: `design_token_add_${tokenPath.replace(/\./g, '_')}`,
          type: 'ADDED',
          category: 'DESIGN_TOKEN',
          path: tokenPath,
          identifier: k,
          label: `Token: ${k}`,
          newValue: tVal
        });
      } else if (sVal !== undefined && tVal === undefined) {
        changes.push({
          id: `design_token_rem_${tokenPath.replace(/\./g, '_')}`,
          type: 'REMOVED',
          category: 'DESIGN_TOKEN',
          path: tokenPath,
          identifier: k,
          label: `Token: ${k}`,
          oldValue: sVal
        });
      } else if (sVal !== tVal) {
        changes.push({
          id: `design_token_mod_${tokenPath.replace(/\./g, '_')}`,
          type: 'MODIFIED',
          category: 'DESIGN_TOKEN',
          path: tokenPath,
          identifier: k,
          label: `Token: ${k}`,
          oldValue: sVal,
          newValue: tVal
        });
      }
    }
  }

  scanTokens(srcTokens, tgtTokens, `${basePath}.tokens`);

  // 2. Components
  const srcComps: any[] = source?.components || [];
  const tgtComps: any[] = target?.components || [];
  const srcCompMap = new Map(srcComps.map((c: any, i: number) => [c.name || c.id || `c_${i}`, c]));
  const tgtCompMap = new Map(tgtComps.map((c: any, i: number) => [c.name || c.id || `c_${i}`, c]));

  for (const [name, tgt] of tgtCompMap.entries()) {
    if (!srcCompMap.has(name)) {
      changes.push({
        id: `design_comp_add_${name}`,
        type: 'ADDED',
        category: 'DESIGN_COMPONENT_GUIDE',
        path: `${basePath}.components.${name}`,
        identifier: name,
        label: `Component: ${name}`,
        newValue: tgt
      });
    } else {
      const src = srcCompMap.get(name);
      if (JSON.stringify(src) !== JSON.stringify(tgt)) {
        changes.push({
          id: `design_comp_mod_${name}`,
          type: 'MODIFIED',
          category: 'DESIGN_COMPONENT_GUIDE',
          path: `${basePath}.components.${name}`,
          identifier: name,
          label: `Component: ${name}`,
          oldValue: src,
          newValue: tgt
        });
      }
    }
  }

  for (const [name, src] of srcCompMap.entries()) {
    if (!tgtCompMap.has(name)) {
      changes.push({
        id: `design_comp_rem_${name}`,
        type: 'REMOVED',
        category: 'DESIGN_COMPONENT_GUIDE',
        path: `${basePath}.components.${name}`,
        identifier: name,
        label: `Component: ${name}`,
        oldValue: src
      });
    }
  }

  return changes;
}

