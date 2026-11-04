import { describe, it, expect } from 'vitest';
import { AcceleratorApplicationEngine } from '@sitespec/accelerator-engine';
import { BUILTIN_ACCELERATORS } from '@sitespec/industry-models';
import { validateAccelerator } from '@sitespec/accelerator-validation';

describe('Cross-Industry Validation Matrix (All 8 Core Industries)', () => {
  const engine = new AcceleratorApplicationEngine();

  for (const acc of BUILTIN_ACCELERATORS) {
    it(`validates and applies ${acc.name} (${acc.id})`, async () => {
      // 1. Schema check
      const val = validateAccelerator(acc);
      expect(val.valid).toBe(true);

      // 2. Application check
      const result = await engine.apply([acc], `proj-${acc.id.replace('core:', '')}`, {
        companyName: `Test ${acc.name}`
      });

      expect(result.generatedBlueprint).toBeDefined();
      expect(result.generatedBlueprint.architecture.pages.length).toBeGreaterThan(0);
      expect(result.generatedBlueprint.content.entities.length).toBeGreaterThan(0);
      expect(result.impacts.length).toBeGreaterThan(0);
      expect(result.provenance.engineVersion).toBe('1.0.0');
    });
  }
});

