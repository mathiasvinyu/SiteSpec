import { describe, it, expect } from 'vitest';
import {
  ArchetypeRegistry,
  LifecycleRunner,
  SmokeRunner,
  ScorecardAggregator,
  RefinementRunner,
  DashboardAggregator,
  DashboardReporter,
  RefinementMutationType
} from '@sitespec/factory-validation-engine';

describe('Specification Factory Validation Program E2E Matrix', () => {
  it('executes complete 10-project matrix lifecycle, dimensional scoring, refinement, and dashboard report', () => {
    const archetypes = ArchetypeRegistry.getAllArchetypes();
    expect(archetypes.length).toBe(10);

    // Verify sector representation
    const sectors = new Set(archetypes.map(a => a.sector));
    expect(sectors.has('professional-services')).toBe(true);
    expect(sectors.has('local-business')).toBe(true);
    expect(sectors.has('digital')).toBe(true);
    expect(sectors.has('complex')).toBe(true);

    const scorecards = [];
    const refinementResults = [];

    for (const archetype of archetypes) {
      // 1. Run full 8-stage lifecycle
      const lifecycle = LifecycleRunner.runCompleteLifecycle(archetype);
      expect(lifecycle.project.lifecycleStage).toBe('completed');
      expect(lifecycle.stagesExecuted.length).toBe(8);
      expect(lifecycle.output.generatedFiles.length).toBeGreaterThan(0);

      // 2. Verify smoke build
      const smoke = SmokeRunner.verifyBuildAndSmoke(archetype);
      expect(smoke.buildStatus).toBe('success');
      expect(smoke.compilationErrors.length).toBe(0);

      // 3. Run suggested refinement stress-test mutation
      const refinement = RefinementRunner.runScenario(archetype, archetype.suggestedRefinement);
      expect(refinement.governancePassed).toBe(true);
      expect(refinement.impactAnalysisAccuracy).toBeGreaterThan(80);
      refinementResults.push(refinement);

      // 4. Calculate dimensional scorecard
      const scorecard = ScorecardAggregator.calculate(archetype, smoke, refinement);
      expect(scorecard.passed).toBe(true);
      expect(scorecard.overallScore).toBeGreaterThanOrEqual(80);
      expect(scorecard.planningQuality.score).toBeGreaterThanOrEqual(80);
      expect(scorecard.siteSpecQuality.score).toBeGreaterThanOrEqual(80);
      expect(scorecard.generatedSiteQuality.score).toBeGreaterThanOrEqual(80);
      expect(scorecard.acceleratorQuality.score).toBeGreaterThanOrEqual(80);
      expect(scorecard.aiRefinementQuality.score).toBeGreaterThanOrEqual(80);

      scorecards.push(scorecard);
    }

    // 5. Aggregate program dashboard
    const summary = DashboardAggregator.aggregate(scorecards);
    expect(summary.totalProjects).toBe(10);
    expect(summary.passedCount).toBe(10);
    expect(summary.failedCount).toBe(0);
    expect(summary.passRatePercentage).toBe(100);
    expect(summary.averageOverallScore).toBeGreaterThanOrEqual(90);

    // Verify findings taxonomy
    expect(summary.findingsByCategory['missing-planning-pattern'].length).toBeGreaterThanOrEqual(1);
    expect(summary.findingsByCategory['weak-accelerator'].length).toBeGreaterThanOrEqual(1);
    expect(summary.findingsByCategory['sitespec-gap'].length).toBeGreaterThanOrEqual(1);
    expect(summary.findingsByCategory['ux-improvement'].length).toBeGreaterThanOrEqual(1);
    expect(summary.strategicRecommendations.length).toBeGreaterThanOrEqual(3);

    // 6. Format CLI report
    const cliOutput = DashboardReporter.formatCliReport(summary);
    expect(cliOutput).toContain('PROJECT VALIDATION DASHBOARD v1');
    expect(cliOutput).toContain('100%');
  });
});

