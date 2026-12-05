import { Accelerator } from '@sitespec/accelerator-framework';
import { extractKeywords, computeOverlapScore } from './matcher.js';
import { suggestModularAddons } from './addons.js';

export interface BusinessProfile {
  companyName: string;
  industry?: string;
  description: string;
  targetAudience?: string[];
  primaryGoals?: string[];
  businessModel?: 'b2b' | 'b2c' | 'marketplace' | 'saas' | 'services' | 'nonprofit';
  offerings?: string[];
}

export interface AcceleratorRecommendation {
  acceleratorId: string;
  confidence: number;
  reasons: string[];
  expectedBenefits: string[];
  suggestedModularAddons?: string[];
}

export class RecommendationEngine {
  public async recommend(
    profile: BusinessProfile,
    availableAccelerators: Accelerator[]
  ): Promise<AcceleratorRecommendation[]> {
    if (!availableAccelerators || availableAccelerators.length === 0) {
      return [];
    }

    const profileText = [
      profile.companyName,
      profile.industry || '',
      profile.description,
      ...(profile.targetAudience || []),
      ...(profile.primaryGoals || []),
      ...(profile.offerings || [])
    ].join(' ');

    const profileKeywords = extractKeywords(profileText);
    const recommendations: AcceleratorRecommendation[] = [];

    for (const acc of availableAccelerators) {
      const accText = [
        acc.name,
        acc.description,
        ...(acc.industry || []),
        ...acc.metadata.tags,
        ...(acc.discovery.primaryGoals || []),
        ...(acc.discovery.targetAudience || [])
      ].join(' ');

      const accKeywords = extractKeywords(accText);
      const overlap = computeOverlapScore(profileKeywords, accKeywords);

      // Industry exact match bonus
      let industryBonus = 0;
      const reasons: string[] = [];

      if (profile.industry) {
        const indNorm = profile.industry.toLowerCase();
        const matchesIndustry = acc.industry?.some(i => i.toLowerCase().includes(indNorm) || indNorm.includes(i.toLowerCase()));
        if (matchesIndustry) {
          industryBonus += 0.45;
          reasons.push(`Direct industry alignment with '${profile.industry}'`);
        }
      }

      // Keyword match reason
      if (overlap > 0.15) {
        reasons.push(`Strong vocabulary alignment across services and audience (${Math.round(overlap * 100)}% match)`);
      }

      const totalConfidence = Math.min(1.0, Math.round((overlap * 0.55 + industryBonus) * 100) / 100);

      if (totalConfidence > 0.20 || reasons.length > 0) {
        const expectedBenefits = [
          `Accelerates information architecture generation with ${acc.architecture.pages.length} pre-modeled pages`,
          `Includes ${acc.content.entities.length} standard content entities (${acc.content.entities.map(e => e.name).join(', ')})`,
          `Pre-configured design system aligned with ${acc.design.traits[0]?.value || 'industry standards'}`
        ];

        recommendations.push({
          acceleratorId: acc.id,
          confidence: totalConfidence,
          reasons: reasons.length > 0 ? reasons : ['General domain relevance'],
          expectedBenefits,
          suggestedModularAddons: suggestModularAddons(profile.industry || '', acc)
        });
      }
    }

    // Sort by confidence descending
    recommendations.sort((a, b) => b.confidence - a.confidence);

    return recommendations;
  }
}

