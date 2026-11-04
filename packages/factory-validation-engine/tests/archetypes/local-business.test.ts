import { describe, it, expect } from 'vitest';
import { ArchetypeRegistry } from '../../src/archetypes/registry';
import { LifecycleRunner } from '../../src/lifecycle-runner';
import { SmokeRunner } from '../../src/smoke-runner';

describe('Local Business Archetypes', () => {
  const ids = ['vet-paws-care', 'build-apex-contractors', 'med-harbor-health'];

  it.each(ids)('runs full lifecycle and smoke test for %s', (id) => {
    const archetype = ArchetypeRegistry.getArchetype(id)!;
    expect(archetype).toBeDefined();
    expect(archetype.sector).toBe('local-business');

    const result = LifecycleRunner.runCompleteLifecycle(archetype);
    expect(result.project.lifecycleStage).toBe('completed');
    expect(result.output.generatedFiles.length).toBeGreaterThan(0);

    const smoke = SmokeRunner.verifyBuildAndSmoke(archetype);
    expect(smoke.buildStatus).toBe('success');
  });
});

