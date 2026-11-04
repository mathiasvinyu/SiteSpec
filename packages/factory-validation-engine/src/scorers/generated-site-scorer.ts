import { ArchetypeDefinition } from '../archetypes/base.js';
import { SmokeTestResult } from '../smoke-runner.js';
import { DimensionScore } from '../types.js';

export class GeneratedSiteScorer {
  public static score(archetype: ArchetypeDefinition, smokeResult: SmokeTestResult): DimensionScore {
    let compilationScore = smokeResult.buildStatus === 'success' ? 40 : 0;
    let packagingScore = 20;
    let navigationScore = smokeResult.routeIntegrityCheck.failedRoutes === 0 ? 20 : 10;
    let contentModelScore = 20;
    const findings: string[] = [];

    if (smokeResult.compilationErrors.length > 0) {
      findings.push(...smokeResult.compilationErrors);
    }

    const totalScore = compilationScore + packagingScore + navigationScore + contentModelScore;

    return {
      score: totalScore,
      weight: 0.25,
      metrics: {
        buildStatus: smokeResult.buildStatus,
        routesVerified: smokeResult.routeIntegrityCheck.passedRoutes,
        compilationErrorsCount: smokeResult.compilationErrors.length
      },
      findings
    };
  }
}
