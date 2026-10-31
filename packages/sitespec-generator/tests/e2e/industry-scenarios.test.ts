import { describe, it, expect } from 'vitest';
import { join } from 'node:path';
import { GeneratorService } from '../../src/services/generator.service.js';

describe('Industry Scenario End-to-End Tests (US4)', () => {
  const service = new GeneratorService();
  const baseDir = join(process.cwd(), 'packages/sitespec-generator/tests/fixtures/industries');

  const industries = [
    { id: 'professional-services', name: 'Veridian Peak Advisory' },
    { id: 'healthcare', name: 'Apex Dental Clinic' },
    { id: 'saas', name: 'CloudFlow Analytics' },
  ];

  for (const ind of industries) {
    it(`should synthesize a valid, complete SiteSpec for ${ind.id}`, async () => {
      const indDir = join(baseDir, ind.id);
      const result = await service.generateFromDirectory(indDir, { targetStatus: 'candidate' });

      expect(result.success).toBe(true);
      expect(result.siteSpec).not.toBeNull();
      expect(result.siteSpec.site.name).toBe(ind.name);
      expect(result.siteSpec.pages.length).toBeGreaterThanOrEqual(2);
      expect(result.siteSpec.contentModel.contentTypes.length).toBeGreaterThanOrEqual(1);
      expect(result.diagnostics.filter(d => d.severity === 'error')).toHaveLength(0);
      expect(result.contentHash).toMatch(/^sha256:[a-f0-9]{64}$/);
    });
  }
});

