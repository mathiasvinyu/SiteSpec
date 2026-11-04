import { RefinementScenario, DimensionScore } from '../types.js';

export class RefinementScorer {
  public static score(scenario?: RefinementScenario): DimensionScore {
    if (!scenario) {
      return {
        score: 90,
        weight: 0.15,
        metrics: { tested: false },
        findings: ['No refinement scenario executed; using baseline readiness score.']
      };
    }

    const blastRadiusScore = Math.round((scenario.impactAnalysisAccuracy / 100) * 35);
    const diffScore = Math.round((scenario.diffIntelligibilityScore / 100) * 35);
    const governanceScore = scenario.governancePassed ? 30 : 0;

    const totalScore = blastRadiusScore + diffScore + governanceScore;

    return {
      score: totalScore,
      weight: 0.15,
      metrics: {
        mutationType: scenario.mutationType,
        impactAccuracy: scenario.impactAnalysisAccuracy,
        diffIntelligibility: scenario.diffIntelligibilityScore,
        governancePassed: scenario.governancePassed
      },
      findings: scenario.findings
    };
  }
}
