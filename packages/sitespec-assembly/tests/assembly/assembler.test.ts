import { describe, it, expect } from 'vitest';
import { SiteSpecAssembler } from '../../src/assembly/assembler.js';
import { createValidBundleFixture } from '../fixtures/blueprint-bundle.fixture.js';

describe('SiteSpecAssembler (US1)', () => {
  it('should assemble a valid BlueprintBundle into a canonical SiteSpec document that passes validation', () => {
    const bundle = createValidBundleFixture();
    const assembler = new SiteSpecAssembler();
    const result = assembler.assemble(bundle, { targetStatus: 'candidate' });

    expect(result.success).toBe(true);
    expect(result.siteSpec).not.toBeNull();
    expect(result.siteSpec.metadata.status).toBe('in_review');
    expect(result.siteSpec.site.name).toBe('Veridian Peak Advisory');
    expect(result.siteSpec.pages.length).toBe(2);
    expect(result.siteSpec.contentModel.contentTypes.length).toBe(1);
    expect(result.siteSpec.contentModel.contentTypes[0].id).toBe('service');
    expect(result.contentHash).toMatch(/^sha256:[a-f0-9]{64}$/);
    expect(result.report.pageCount).toBe(2);
    expect(result.report.entityCount).toBe(1);
    expect(result.report.validationSummary.errors).toBe(0);
    expect(result.diagnostics.filter(d => d.severity === 'error')).toHaveLength(0);
  });

  it('should produce identical content hashes across repeated runs (deterministic)', () => {
    const bundle = createValidBundleFixture();
    const assembler = new SiteSpecAssembler();

    const result1 = assembler.assemble(bundle);
    const result2 = assembler.assemble(bundle);

    expect(result1.contentHash).toBe(result2.contentHash);
  });
});
