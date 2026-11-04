import { describe, it, expect } from 'vitest';
import { ArchetypeRegistry } from '../src/archetypes/registry';
import { RefinementRunner } from '../src/refinements/refinement-runner';

describe('RefinementRunner & Mutation Scenarios', () => {
  const archetype = ArchetypeRegistry.getArchetype('saas-cloudpulse')!;

  it('runs add-careers mutation scenario', () => {
    const res = RefinementRunner.runScenario(archetype, 'add-careers');
    expect(res.mutationType).toBe('add-careers');
    expect(res.governancePassed).toBe(true);
    expect(res.validationErrorsCount).toBe(0);
    expect(res.impactAnalysisAccuracy).toBeGreaterThan(90);
  });

  it('runs add-location mutation scenario', () => {
    const res = RefinementRunner.runScenario(archetype, 'add-location');
    expect(res.mutationType).toBe('add-location');
    expect(res.governancePassed).toBe(true);
  });

  it('runs improve-lead-gen mutation scenario', () => {
    const res = RefinementRunner.runScenario(archetype, 'improve-lead-gen');
    expect(res.mutationType).toBe('improve-lead-gen');
    expect(res.governancePassed).toBe(true);
  });

  it('runs add-resource-library mutation scenario', () => {
    const res = RefinementRunner.runScenario(archetype, 'add-resource-library');
    expect(res.mutationType).toBe('add-resource-library');
    expect(res.governancePassed).toBe(true);
  });
});

