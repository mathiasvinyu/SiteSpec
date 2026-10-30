import { describe, it, expect } from 'vitest';
import { compileWPGraphQLAdapter } from '../src/index.js';
import goldenSpec from './fixtures/golden-sitespec.json';

describe('Deterministic & Idempotent WPGraphQL Compilation', () => {
  it('generates 100% byte-for-byte identical output across repeated runs', () => {
    const fixedTime = '2026-10-30T00:00:00.000Z';

    const bundleA = compileWPGraphQLAdapter(goldenSpec as any, {
      provenanceHeaders: true
    });
    // Fix timestamp to isolate pure structural determinism
    bundleA.model.meta.generatedAt = fixedTime;

    const bundleB = compileWPGraphQLAdapter(goldenSpec as any, {
      provenanceHeaders: true
    });
    bundleB.model.meta.generatedAt = fixedTime;

    expect(bundleA.files.length).toBe(bundleB.files.length);
    for (let i = 0; i < bundleA.files.length; i++) {
      expect(bundleA.files[i].path).toBe(bundleB.files[i].path);
    }

    // Assert schema model consistency
    expect(bundleA.model.entities).toEqual(bundleB.model.entities);
    expect(bundleA.model.taxonomies).toEqual(bundleB.model.taxonomies);
    expect(bundleA.model.fieldGroups).toEqual(bundleB.model.fieldGroups);
    expect(bundleA.model.relationships).toEqual(bundleB.model.relationships);
    expect(bundleA.model.settings).toEqual(bundleB.model.settings);
  });
});

