import { describe, it, expect } from 'vitest';
import { AcceleratorApplicationEngine } from '../src/applicator.js';
import {
  VeterinaryClinicAccelerator,
  AccountingFirmAccelerator,
  LawFirmAccelerator,
  B2BSaaSAccelerator
} from '@sitespec/industry-models';

describe('SiteSpec Generation Validation (Technology Independence)', () => {
  const accelerators = [
    VeterinaryClinicAccelerator,
    AccountingFirmAccelerator,
    LawFirmAccelerator,
    B2BSaaSAccelerator
  ];

  for (const acc of accelerators) {
    it(`guarantees canonical technology independence for ${acc.name}`, async () => {
      const engine = new AcceleratorApplicationEngine();
      const result = await engine.apply([acc], 'test-project');

      const jsonStr = JSON.stringify(result.generatedBlueprint);

      // Verify zero tech stack leakage
      const forbiddenTokens = [
        'astro',
        'nextjs',
        'wordpress',
        'acf',
        'sanity',
        'payload',
        'cloudflare',
        'vercel',
        'netlify'
      ];

      for (const token of forbiddenTokens) {
        // Ensure no field keys or values contain forbidden framework names
        const regex = new RegExp(`"${token}"`, 'i');
        expect(regex.test(jsonStr)).toBe(false);
      }

      // Verify required architectural structure
      expect(result.generatedBlueprint.architecture.pages.length).toBeGreaterThan(0);
      expect(result.generatedBlueprint.content.entities.length).toBeGreaterThan(0);
      expect(result.generatedBlueprint.design.palette.primary).toBeDefined();
    });
  }
});

