import { describe, it, expect } from 'vitest';
import { DiffEngine } from '../../packages/diff-engine/src/index.js';

describe('Determinism & Stress Tests', () => {
  it('guarantees identical change set outputs on repeated runs', () => {
    const engine = new DiffEngine();
    const docA = { pages: [{ slug: 'a' }, { slug: 'b' }], entities: [{ name: 'User' }] };
    const docB = { pages: [{ slug: 'a' }, { slug: 'c' }], entities: [{ name: 'User' }, { name: 'Post' }] };

    const run1 = engine.compare(docA, docB, { contextType: 'SITESPEC' });
    const run2 = engine.compare(docA, docB, { contextType: 'SITESPEC' });

    expect(run1.stats).toEqual(run2.stats);
    expect(run1.changes.map(c => c.id)).toEqual(run2.changes.map(c => c.id));
  });

  it('diffs large blueprints (100+ pages and 50+ entities) in under 200ms', () => {
    const engine = new DiffEngine();
    const pagesA = Array.from({ length: 150 }, (_, i) => ({ slug: `page-${i}`, title: `Page ${i}` }));
    const pagesB = Array.from({ length: 160 }, (_, i) => ({ slug: `page-${i}`, title: `Page ${i} modified` }));
    const entitiesA = Array.from({ length: 60 }, (_, i) => ({ name: `Entity${i}`, fields: [{ name: 'id', type: 'string' }] }));
    const entitiesB = Array.from({ length: 70 }, (_, i) => ({ name: `Entity${i}`, fields: [{ name: 'id', type: 'string' }] }));

    const start = performance.now();
    const changeSet = engine.compare({ pages: pagesA, entities: entitiesA }, { pages: pagesB, entities: entitiesB }, { contextType: 'SITESPEC' });
    const elapsed = performance.now() - start;

    expect(elapsed).toBeLessThan(200);
    expect(changeSet.stats.total).toBeGreaterThan(0);
  });
});

