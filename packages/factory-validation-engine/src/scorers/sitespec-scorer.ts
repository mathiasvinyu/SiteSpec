import { ArchetypeDefinition } from '../archetypes/base.js';
import { DimensionScore } from '../types.js';

export class SiteSpecScorer {
  public static score(archetype: ArchetypeDefinition): DimensionScore {
    let syntacticScore = 40;
    let semanticScore = 40;
    let nonContradictionScore = 20;
    const findings: string[] = [];

    // Syntactic validation checks
    if (!archetype.id || !archetype.name) {
      syntacticScore -= 10;
      findings.push('Missing top-level identifier or site name.');
    }

    // Semantic validation checks
    const routePaths = new Set<string>();
    archetype.sitemap.forEach(r => {
      if (routePaths.has(r.path)) {
        semanticScore -= 10;
        findings.push(`Duplicate route collision: ${r.path}`);
      }
      routePaths.add(r.path);
    });

    const totalScore = Math.max(0, Math.min(100, syntacticScore + semanticScore + nonContradictionScore));

    return {
      score: totalScore,
      weight: 0.25,
      metrics: {
        syntacticPassed: syntacticScore === 40,
        semanticPassed: semanticScore === 40,
        routeCollisions: archetype.sitemap.length - routePaths.size
      },
      findings
    };
  }
}
