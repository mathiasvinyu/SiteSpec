import { ArchetypeDefinition } from '../archetypes/base.js';
import { DimensionScore } from '../types.js';

export class AcceleratorScorer {
  public static score(archetype: ArchetypeDefinition): DimensionScore {
    let recommendationScore = 40;
    let utilityScore = 35;
    let noiseScore = 15;
    const findings: string[] = [];

    if (!archetype.acceleratorKey) {
      recommendationScore -= 20;
      utilityScore -= 20;
      findings.push(`No native accelerator configured for industry: ${archetype.industry}; fallback to base model.`);
    } else {
      // Check for generic accelerators
      if (archetype.acceleratorKey.includes('general') || archetype.acceleratorKey.includes('startup')) {
        utilityScore -= 5;
        findings.push(`Accelerator ${archetype.acceleratorKey} is somewhat generic for ${archetype.industry}.`);
      }
    }

    const totalScore = recommendationScore + utilityScore + noiseScore;

    return {
      score: totalScore,
      weight: 0.15,
      metrics: {
        hasAccelerator: !!archetype.acceleratorKey,
        acceleratorKey: archetype.acceleratorKey || 'none'
      },
      findings
    };
  }
}
