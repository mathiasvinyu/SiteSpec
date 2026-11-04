import { ArchetypeDefinition } from '../archetypes/base.js';
import { SmokeTestResult } from '../smoke-runner.js';
import { RefinementScenario, ValidationScorecard } from '../types.js';
import { PlanningScorer } from './planning-scorer.js';
import { SiteSpecScorer } from './sitespec-scorer.js';
import { GeneratedSiteScorer } from './generated-site-scorer.js';
import { AcceleratorScorer } from './accelerator-scorer.js';
import { RefinementScorer } from './refinement-scorer.js';

export class ScorecardAggregator {
  public static calculate(
    archetype: ArchetypeDefinition,
    smokeResult: SmokeTestResult,
    refinementScenario?: RefinementScenario
  ): ValidationScorecard {
    const planningQuality = PlanningScorer.score(archetype);
    const siteSpecQuality = SiteSpecScorer.score(archetype);
    const generatedSiteQuality = GeneratedSiteScorer.score(archetype, smokeResult);
    const acceleratorQuality = AcceleratorScorer.score(archetype);
    const aiRefinementQuality = RefinementScorer.score(refinementScenario);

    const overallScore = Math.round(
      planningQuality.score * planningQuality.weight +
      siteSpecQuality.score * siteSpecQuality.weight +
      generatedSiteQuality.score * generatedSiteQuality.weight +
      acceleratorQuality.score * acceleratorQuality.weight +
      aiRefinementQuality.score * aiRefinementQuality.weight
    );

    return {
      id: `scorecard-${archetype.id}`,
      projectId: archetype.id,
      overallScore,
      passed: overallScore >= 80,
      planningQuality,
      siteSpecQuality,
      generatedSiteQuality,
      acceleratorQuality,
      aiRefinementQuality,
      evaluatedAt: new Date().toISOString()
    };
  }
}
