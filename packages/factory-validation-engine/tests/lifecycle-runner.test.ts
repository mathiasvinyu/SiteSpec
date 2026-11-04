import { describe, it, expect } from 'vitest';
import { ArchetypeRegistry } from '../src/archetypes/registry';
import { LifecycleRunner } from '../src/lifecycle-runner';
import { SmokeRunner } from '../src/smoke-runner';

describe('LifecycleRunner & SmokeRunner', () => {
  it('loads all 10 registered archetypes', () => {
    const archetypes = ArchetypeRegistry.getAllArchetypes();
    expect(archetypes.length).toBe(10);
  });

  it('runs complete 8-stage lifecycle for an archetype', () => {
    const archetype = ArchetypeRegistry.getArchetype('acc-firm-ledger')!;
    expect(archetype).toBeDefined();

    const result = LifecycleRunner.runCompleteLifecycle(archetype);
    expect(result.project.lifecycleStage).toBe('completed');
    expect(result.stagesExecuted.length).toBe(8);
    expect(result.output.validationStatus.syntacticPassed).toBe(true);
    expect(result.output.validationStatus.semanticPassed).toBe(true);
    expect(result.output.generatedFiles.length).toBe(archetype.sitemap.length);
  });

  it('verifies smoke build without compilation errors', () => {
    const archetype = ArchetypeRegistry.getArchetype('enterprise-omnicorp')!;
    const smokeResult = SmokeRunner.verifyBuildAndSmoke(archetype);

    expect(smokeResult.buildStatus).toBe('success');
    expect(smokeResult.compilationErrors.length).toBe(0);
    expect(smokeResult.routeIntegrityCheck.passedRoutes).toBe(archetype.sitemap.length);
  });
});

