import { describe, it, expect } from 'vitest';
import { ArchetypeRegistry } from '../src/archetypes/registry';
import { SmokeRunner } from '../src/smoke-runner';
import { ScorecardAggregator } from '../src/scorers/scorecard-aggregator';

describe('ScorecardAggregator & Dimensional Scorers', () => {
  it('calculates a full 5-dimension scorecard for an archetype', () => {
    const archetype = ArchetypeRegistry.getArchetype('acc-firm-ledger')!;
    const smokeResult = SmokeRunner.verifyBuildAndSmoke(archetype);
    const scorecard = ScorecardAggregator.calculate(archetype, smokeResult);

    expect(scorecard.projectId).toBe('acc-firm-ledger');
    expect(scorecard.overallScore).toBeGreaterThanOrEqual(80);
    expect(scorecard.passed).toBe(true);

    expect(scorecard.planningQuality.score).toBeGreaterThan(0);
    expect(scorecard.siteSpecQuality.score).toBeGreaterThan(0);
    expect(scorecard.generatedSiteQuality.score).toBeGreaterThan(0);
    expect(scorecard.acceleratorQuality.score).toBeGreaterThan(0);
    expect(scorecard.aiRefinementQuality.score).toBeGreaterThan(0);
  });
});

