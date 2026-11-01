import { isObject } from './structural-diff.js';

export interface MatchedEntityPair<T = unknown> {
  sourceItem?: T;
  targetItem?: T;
  sourceIndex?: number;
  targetIndex?: number;
  identifier: string;
  isRenamed?: boolean;
  isMoved?: boolean;
  oldIdentifier?: string;
  newIdentifier?: string;
}

export function extractIdentifier(item: unknown): string | undefined {
  if (!isObject(item)) return undefined;
  if (typeof item.id === 'string' && item.id.trim()) return item.id.trim();
  if (typeof item.slug === 'string' && item.slug.trim()) return item.slug.trim();
  if (typeof item.name === 'string' && item.name.trim()) return item.name.trim();
  if (typeof item.key === 'string' && item.key.trim()) return item.key.trim();
  if (typeof item.path === 'string' && item.path.trim()) return item.path.trim();
  return undefined;
}

export function correlateEntities<T = unknown>(
  sourceList: T[],
  targetList: T[]
): MatchedEntityPair<T>[] {
  const pairs: MatchedEntityPair<T>[] = [];
  const unmatchedSourceIndices = new Set<number>(sourceList.map((_, i) => i));
  const unmatchedTargetIndices = new Set<number>(targetList.map((_, i) => i));

  // 1. Direct identifier match
  for (let sIdx = 0; sIdx < sourceList.length; sIdx++) {
    const sItem = sourceList[sIdx];
    const sId = extractIdentifier(sItem);
    if (!sId) continue;

    for (let tIdx = 0; tIdx < targetList.length; tIdx++) {
      if (!unmatchedTargetIndices.has(tIdx)) continue;
      const tItem = targetList[tIdx];
      const tId = extractIdentifier(tItem);

      if (sId === tId) {
        pairs.push({
          sourceItem: sItem,
          targetItem: tItem,
          sourceIndex: sIdx,
          targetIndex: tIdx,
          identifier: sId,
          isMoved: sIdx !== tIdx
        });
        unmatchedSourceIndices.delete(sIdx);
        unmatchedTargetIndices.delete(tIdx);
        break;
      }
    }
  }

  // 2. Heuristic match for Renames: Same non-id structural properties (e.g. description, template, type)
  for (const sIdx of Array.from(unmatchedSourceIndices)) {
    const sItem = sourceList[sIdx];
    const sId = extractIdentifier(sItem);

    for (const tIdx of Array.from(unmatchedTargetIndices)) {
      const tItem = targetList[tIdx];
      const tId = extractIdentifier(tItem);

      if (sItem && tItem && isObject(sItem) && isObject(tItem)) {
        const similarity = calculateObjectSimilarity(sItem, tItem);
        // High similarity (>0.7) and both have different identifiers => Renamed!
        if (similarity >= 0.7 && sId && tId && sId !== tId) {
          pairs.push({
            sourceItem: sItem,
            targetItem: tItem,
            sourceIndex: sIdx,
            targetIndex: tIdx,
            identifier: tId,
            isRenamed: true,
            oldIdentifier: sId,
            newIdentifier: tId,
            isMoved: sIdx !== tIdx
          });
          unmatchedSourceIndices.delete(sIdx);
          unmatchedTargetIndices.delete(tIdx);
          break;
        }
      }
    }
  }

  // 3. Leftover source items = REMOVED
  for (const sIdx of unmatchedSourceIndices) {
    const sItem = sourceList[sIdx];
    const sId = extractIdentifier(sItem) || `item_${sIdx}`;
    pairs.push({
      sourceItem: sItem,
      sourceIndex: sIdx,
      identifier: sId
    });
  }

  // 4. Leftover target items = ADDED
  for (const tIdx of unmatchedTargetIndices) {
    const tItem = targetList[tIdx];
    const tId = extractIdentifier(tItem) || `item_${tIdx}`;
    pairs.push({
      targetItem: tItem,
      targetIndex: tIdx,
      identifier: tId
    });
  }

  return pairs;
}

function calculateObjectSimilarity(
  obj1: Record<string, unknown>,
  obj2: Record<string, unknown>
): number {
  const keys1 = Object.keys(obj1).filter(k => k !== 'id' && k !== 'name' && k !== 'slug');
  const keys2 = Object.keys(obj2).filter(k => k !== 'id' && k !== 'name' && k !== 'slug');
  const sharedKeys = keys1.filter(k => keys2.includes(k));
  if (sharedKeys.length === 0) return 0;

  let matchingProps = 0;
  for (const k of sharedKeys) {
    if (JSON.stringify(obj1[k]) === JSON.stringify(obj2[k])) {
      matchingProps++;
    }
  }

  return matchingProps / Math.max(keys1.length, keys2.length);
}

