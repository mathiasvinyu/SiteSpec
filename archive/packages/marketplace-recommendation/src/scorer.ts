import { MarketplaceAsset } from "@sitespec/marketplace-core";

export interface ProjectProfileInput {
  industry: string;
  businessGoals: string[];
  audience: string[];
  projectType?: string;
}

export interface ScoredAssetMatch {
  asset: MarketplaceAsset;
  score: number; // 0 - 100
  reasons: string[];
}

export class AffinityScorer {
  scoreAsset(asset: MarketplaceAsset, profile: ProjectProfileInput): ScoredAssetMatch {
    let score = 0;
    const reasons: string[] = [];

    // 1. Industry alignment (40 pts)
    const indMatch = asset.metadata.industryTags?.some(
      (t) => t.toLowerCase() === profile.industry.toLowerCase()
    );
    if (indMatch) {
      score += 40;
      reasons.push(`Direct industry match for '${profile.industry}'`);
    }

    // 2. Business goals alignment (30 pts max)
    const goalMatches = profile.businessGoals.filter((g) =>
      asset.metadata.keywords?.some((k) => k.toLowerCase().includes(g.toLowerCase()))
    );
    if (goalMatches.length > 0) {
      const pts = Math.min(30, goalMatches.length * 15);
      score += pts;
      reasons.push(`Matches business goals: ${goalMatches.join(", ")}`);
    }

    // 3. Audience alignment (20 pts max)
    const audMatches = profile.audience.filter((a) =>
      asset.metadata.audienceTags?.some((t) => t.toLowerCase().includes(a.toLowerCase()))
    );
    if (audMatches.length > 0) {
      const pts = Math.min(20, audMatches.length * 10);
      score += pts;
      reasons.push(`Matches target audiences: ${audMatches.join(", ")}`);
    }

    // 4. Quality & trust bonus (10 pts)
    if (asset.publisher.verified) {
      score += 5;
      reasons.push("Published by a Verified Partner");
    }
    if (asset.stats.rating >= 4.8) {
      score += 5;
      reasons.push("Top-rated asset community rating");
    }

    return {
      asset,
      score: Math.min(100, score),
      reasons
    };
  }
}

