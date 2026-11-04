import { describe, it, expect } from 'vitest';
import { ArchetypeRegistry } from '../src/archetypes/registry';
import { SmokeRunner } from '../src/smoke-runner';
import { ScorecardAggregator } from '../src/scorers/scorecard-aggregator';
import { DashboardAggregator } from '../src/dashboard/aggregator';
import { DashboardReporter } from '../src/dashboard/reporter';

describe('DashboardAggregator & Reporter', () => {
  it('aggregates all 10 project scorecards and formats CLI report', () => {
    const archetypes = ArchetypeRegistry.getAllArchetypes();
    expect(archetypes.length).toBe(10);

    const scorecards = archetypes.map(a => {
      const smoke = SmokeRunner.verifyBuildAndSmoke(a);
      return ScorecardAggregator.calculate(a, smoke);
    });

    const summary = DashboardAggregator.aggregate(scorecards);
    expect(summary.totalProjects).toBe(10);
    expect(summary.passedCount).toBe(10);
    expect(summary.passRatePercentage).toBe(100);
    expect(summary.averageOverallScore).toBeGreaterThanOrEqual(80);

    // Verify findings taxonomy
    expect(summary.findingsByCategory['missing-planning-pattern'].length).toBeGreaterThan(0);
    expect(summary.findingsByCategory['weak-accelerator'].length).toBeGreaterThan(0);
    expect(summary.findingsByCategory['sitespec-gap'].length).toBeGreaterThan(0);
    expect(summary.findingsByCategory['ux-improvement'].length).toBeGreaterThan(0);
    expect(summary.strategicRecommendations.length).toBeGreaterThan(0);

    // Verify CLI report formatting
    const formatted = DashboardReporter.formatCliReport(summary);
    expect(formatted).toContain('PROJECT VALIDATION DASHBOARD v1');
    expect(formatted).toContain('SYSTEMIC DISCOVERIES & PLATFORM GAPS');
  });
});

