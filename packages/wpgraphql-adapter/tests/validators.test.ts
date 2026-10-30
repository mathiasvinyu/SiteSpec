import { describe, it, expect } from 'vitest';
import { validateWPGraphQLMapping } from '../src/validators/index.js';

describe('validateWPGraphQLMapping', () => {
  it('detects type collisions when two entities map to the same GraphQL type', () => {
    const spec = {
      entities: [
        { name: 'Service', slug: 'service' },
        { name: 'Service (Duplicate)', slug: 'service' }
      ]
    };

    const res = validateWPGraphQLMapping(spec as any);
    expect(res.valid).toBe(false);
    expect(res.errors[0].code).toBe('TYPE_COLLISION');
  });

  it('warns on reserved type names when prefix is omitted', () => {
    const spec = {
      entities: [
        { name: 'Post', slug: 'post' }
      ]
    };

    const res = validateWPGraphQLMapping(spec as any);
    expect(res.valid).toBe(true);
    expect(res.warnings.length).toBeGreaterThan(0);
    expect(res.warnings[0]).toContain("reserved GraphQL type 'Post'");
  });
});

