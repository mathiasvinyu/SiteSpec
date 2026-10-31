import { describe, it, expect } from 'vitest';
import { canonicalizeJson, stringifyCanonicalJson, computeCanonicalHash } from '../../src/assembly/canonical-hash.js';

describe('canonical-hash', () => {
  it('should recursively sort keys regardless of original insertion order', () => {
    const objA = { z: 1, a: 2, m: { y: 'bar', b: 'foo' } };
    const objB = { a: 2, m: { b: 'foo', y: 'bar' }, z: 1 };

    expect(stringifyCanonicalJson(objA)).toBe(stringifyCanonicalJson(objB));
    expect(computeCanonicalHash(objA)).toBe(computeCanonicalHash(objB));
  });

  it('should preserve array element order while canonicalizing inner objects', () => {
    const obj = {
      list: [
        { z: 1, a: 2 },
        { y: 3, b: 4 },
      ],
    };

    const canonical = canonicalizeJson(obj) as any;
    expect(Object.keys(canonical.list[0])).toEqual(['a', 'z']);
    expect(Object.keys(canonical.list[1])).toEqual(['b', 'y']);
  });
});

