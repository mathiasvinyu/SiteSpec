import { describe, it, expect } from 'vitest';
import { DiffEngine, structuralDiff } from '../../packages/diff-engine/src/index.js';

describe('DiffEngine & Structural Comparator', () => {
  it('correctly detects raw structural additions and removals', () => {
    const objA = { name: 'Acme', count: 10 };
    const objB = { name: 'Acme', count: 20, active: true };

    const diffs = structuralDiff(objA, objB);
    expect(diffs).toHaveLength(2);
    expect(diffs.find(d => d.path === 'count')?.type).toBe('MODIFIED');
    expect(diffs.find(d => d.path === 'active')?.type).toBe('ADDED');
  });

  it('runs semantic compare and computes change set statistics', () => {
    const engine = new DiffEngine();
    const blueprintA = {
      pages: [
        { slug: 'home', title: 'Home' },
        { slug: 'services', title: 'Services' }
      ]
    };
    const blueprintB = {
      pages: [
        { slug: 'home', title: 'Home' },
        { slug: 'solutions', title: 'Services', template: 'page' }, // Rename
        { slug: 'careers', title: 'Careers' } // Add
      ]
    };

    const changeSet = engine.compare(blueprintA, blueprintB, { contextType: 'ARCHITECTURE' });
    expect(changeSet.stats.added).toBeGreaterThanOrEqual(1);
    expect(changeSet.changes.some(c => c.type === 'ADDED' && c.identifier === 'careers')).toBe(true);
  });
});

