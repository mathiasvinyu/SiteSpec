import { describe, it, expect } from 'vitest';
import { generateACF } from '../../src/index.js';
import { sampleBasicSpec } from '../fixtures/sample-specs.js';

describe('User Story 5: Idempotency & Provenance Tests', () => {
  it('guarantees 100% byte-for-byte identical output across separate runs', async () => {
    const run1 = await generateACF(sampleBasicSpec as any, { format: 'both' });
    const run2 = await generateACF(sampleBasicSpec as any, { format: 'both' });

    expect(run1.files).toHaveLength(2);
    expect(run2.files).toHaveLength(2);

    expect(run1.files[0].path).toBe(run2.files[0].path);
    expect(run1.files[0].content).toBe(run2.files[0].content);

    expect(run1.files[1].path).toBe(run2.files[1].path);
    expect(run1.files[1].content).toBe(run2.files[1].content);
  });

  it('embeds anti-tampering provenance headers in generated JSON and PHP', async () => {
    const result = await generateACF(sampleBasicSpec as any, { format: 'both' });

    const jsonFile = result.files.find((f) => f.format === 'json');
    expect(jsonFile?.content).toContain('DO NOT EDIT DIRECTLY. Generated deterministically by @sitespec/acf-adapter');

    const phpFile = result.files.find((f) => f.format === 'php');
    expect(phpFile?.content).toContain('acf_add_local_field_group');
    expect(phpFile?.content).toContain('DO NOT EDIT DIRECTLY');
  });
});

