import type { RawDiffItem } from '@sitespec/change-analysis';

export function isObject(val: unknown): val is Record<string, unknown> {
  return typeof val === 'object' && val !== null && !Array.isArray(val);
}

export function structuralDiff(
  source: unknown,
  target: unknown,
  currentPath = ''
): RawDiffItem[] {
  const diffs: RawDiffItem[] = [];

  if (source === target) {
    return diffs;
  }

  if (source === undefined && target !== undefined) {
    diffs.push({
      type: 'ADDED',
      path: currentPath,
      newValue: target
    });
    return diffs;
  }

  if (source !== undefined && target === undefined) {
    diffs.push({
      type: 'REMOVED',
      path: currentPath,
      oldValue: source
    });
    return diffs;
  }

  if (Array.isArray(source) && Array.isArray(target)) {
    // Array comparison
    return diffArrays(source, target, currentPath);
  }

  if (isObject(source) && isObject(target)) {
    const allKeys = Array.from(new Set([...Object.keys(source), ...Object.keys(target)]));
    for (const key of allKeys) {
      const propPath = currentPath ? `${currentPath}.${key}` : key;
      const val1 = source[key];
      const val2 = target[key];

      if (val1 === undefined && val2 !== undefined) {
        diffs.push({
          type: 'ADDED',
          path: propPath,
          key,
          newValue: val2
        });
      } else if (val1 !== undefined && val2 === undefined) {
        diffs.push({
          type: 'REMOVED',
          path: propPath,
          key,
          oldValue: val1
        });
      } else {
        diffs.push(...structuralDiff(val1, val2, propPath));
      }
    }
    return diffs;
  }

  // Primitive change
  if (source !== target) {
    diffs.push({
      type: 'MODIFIED',
      path: currentPath,
      oldValue: source,
      newValue: target
    });
  }

  return diffs;
}

function diffArrays(
  arr1: unknown[],
  arr2: unknown[],
  basePath: string
): RawDiffItem[] {
  const diffs: RawDiffItem[] = [];
  const maxLen = Math.max(arr1.length, arr2.length);

  for (let i = 0; i < maxLen; i++) {
    const itemPath = `${basePath}[${i}]`;
    const item1 = arr1[i];
    const item2 = arr2[i];

    if (item1 === undefined && item2 !== undefined) {
      diffs.push({
        type: 'ADDED',
        path: itemPath,
        newValue: item2
      });
    } else if (item1 !== undefined && item2 === undefined) {
      diffs.push({
        type: 'REMOVED',
        path: itemPath,
        oldValue: item1
      });
    } else {
      diffs.push(...structuralDiff(item1, item2, itemPath));
    }
  }

  return diffs;
}

