import { describe, it, expect } from 'vitest';
import { AcceleratorApplicationEngine } from '../src/applicator.js';
import { VeterinaryClinicAccelerator } from '@sitespec/industry-models';

describe('AcceleratorApplicationEngine (US1 MVP)', () => {
  it('applies Veterinary Clinic accelerator to produce complete blueprint recommendations', async () => {
    const engine = new AcceleratorApplicationEngine();
    const result = await engine.apply([VeterinaryClinicAccelerator], 'paws-clinic', {
      companyName: 'Paws & Claws Animal Care'
    });

    expect(result.projectId).toBe('paws-clinic');
    expect(result.appliedAccelerators).toEqual([
      { id: 'core:veterinary-clinic', version: '1.0.0' }
    ]);

    // Check Architecture
    const pages = result.generatedBlueprint.architecture.pages;
    expect(pages.length).toBeGreaterThanOrEqual(4);
    expect(pages.some((p: any) => p.slug === '/emergency')).toBe(true);

    // Check Content
    const entities = result.generatedBlueprint.content.entities;
    expect(entities.some((e: any) => e.slug === 'veterinarians')).toBe(true);
    expect(entities.some((e: any) => e.slug === 'services')).toBe(true);

    // Check Impacts
    expect(result.impacts.length).toBeGreaterThan(10);
    expect(result.impacts.some(i => i.category === 'architecture')).toBe(true);
    expect(result.impacts.some(i => i.category === 'content')).toBe(true);
    expect(result.impacts.some(i => i.category === 'design')).toBe(true);

    // Check Provenance
    expect(result.provenance.engineVersion).toBe('1.0.0');
    expect(result.provenance.appliedAt).toBeDefined();
  });
});

