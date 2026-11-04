import { describe, it, expect } from 'vitest';
import { ArchetypeRegistry } from '../../src/archetypes/registry';
import { LifecycleRunner } from '../../src/lifecycle-runner';
import { SmokeRunner } from '../../src/smoke-runner';

describe('Complex Multi-Location Enterprise Archetype', () => {
  const id = 'enterprise-omnicorp';

  it('runs full lifecycle and smoke test for enterprise-omnicorp', () => {
    const archetype = ArchetypeRegistry.getArchetype(id)!;
    expect(archetype).toBeDefined();
    expect(archetype.sector).toBe('complex');
    expect(archetype.sitemap.length).toBeGreaterThanOrEqual(10);

    const result = LifecycleRunner.runCompleteLifecycle(archetype);
    expect(result.project.lifecycleStage).toBe('completed');
    expect(result.output.generatedFiles.length).toBe(archetype.sitemap.length);

    const smoke = SmokeRunner.verifyBuildAndSmoke(archetype);
    expect(smoke.buildStatus).toBe('success');
    expect(smoke.routeIntegrityCheck.passedRoutes).toBe(archetype.sitemap.length);
  });
});

