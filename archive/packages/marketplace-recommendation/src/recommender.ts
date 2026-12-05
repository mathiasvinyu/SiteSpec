import { MarketplaceRegistry } from "@sitespec/marketplace-registry";
import { AffinityScorer, ProjectProfileInput, ScoredAssetMatch } from "./scorer.js";

export class MarketplaceRecommender {
  private scorer = new AffinityScorer();

  constructor(private registry: MarketplaceRegistry) {}

  recommend(profile: ProjectProfileInput, limit = 5): ScoredAssetMatch[] {
    const allAssets = this.registry.query({ visibility: "global" });
    const scored = allAssets
      .map((a) => this.scorer.scoreAsset(a, profile))
      .filter((s) => s.score > 25);

    scored.sort((a, b) => b.score - a.score);
    return scored.slice(0, limit);
  }
}

