import { ArchetypeDefinition } from '../archetypes/base.js';
import { DimensionScore } from '../types.js';

export class PlanningScorer {
  public static score(archetype: ArchetypeDefinition): DimensionScore {
    let architectureScore = 25;
    let journeysScore = 25;
    let entitiesScore = 25;
    let relationshipsScore = 25;
    const findings: string[] = [];

    // Verify architecture depth
    if (archetype.sitemap.length < 5) {
      architectureScore -= 5;
      findings.push(`Sitemap has limited depth: only ${archetype.sitemap.length} routes.`);
    }

    // Verify user journeys coverage
    if (!archetype.discoveryIntent.targetAudience || archetype.discoveryIntent.targetAudience.length < 2) {
      journeysScore -= 5;
      findings.push('Target audience definitions lack segmentation depth.');
    }

    // Verify entity definitions
    if (archetype.contentTypes.length === 0) {
      entitiesScore -= 15;
      findings.push('Zero custom content models defined.');
    } else {
      archetype.contentTypes.forEach(ct => {
        if (ct.fields.length < 2) {
          entitiesScore -= 3;
          findings.push(`Content model ${ct.name} has fewer than 2 fields.`);
        }
      });
    }

    const totalScore = Math.max(0, Math.min(100, architectureScore + journeysScore + entitiesScore + relationshipsScore));

    return {
      score: totalScore,
      weight: 0.20,
      metrics: {
        totalRoutes: archetype.sitemap.length,
        totalEntities: archetype.contentTypes.length,
        targetAudiencesCount: archetype.discoveryIntent.targetAudience.length
      },
      findings
    };
  }
}
