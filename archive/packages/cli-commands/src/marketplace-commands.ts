import { MarketplaceAsset } from "@sitespec/marketplace-core";
import { MarketplaceRegistry } from "@sitespec/marketplace-registry";
import { MarketplaceValidator } from "@sitespec/marketplace-validation";
import { PublicationSubmissionCoordinator } from "@sitespec/marketplace-publishing";
import { FacetedFilter } from "@sitespec/marketplace-discovery";
import { AcceleratorDistributionService, ProjectManifestManager } from "@sitespec/accelerator-distribution";
import { AssetLineageService } from "@sitespec/asset-lineage";
import { MarketplaceRecommender } from "@sitespec/marketplace-recommendation";

export class MarketplaceCliHandler {
  private registry = new MarketplaceRegistry();
  private validator = new MarketplaceValidator();
  private coordinator: PublicationSubmissionCoordinator;
  private filter = new FacetedFilter();
  private distribution: AcceleratorDistributionService;
  private lineage: AssetLineageService;
  private recommender: MarketplaceRecommender;

  constructor() {
    this.coordinator = new PublicationSubmissionCoordinator(this.registry, this.validator);
    this.distribution = new AcceleratorDistributionService(this.registry);
    this.lineage = new AssetLineageService(this.registry);
    this.recommender = new MarketplaceRecommender(this.registry);
  }

  publish(asset: MarketplaceAsset, version: string, payload: any, changelog: string, author: string): MarketplaceAsset {
    return this.coordinator.submitAndPublish({
      asset,
      versionNumber: version,
      payload,
      changelog,
      submittedBy: author
    });
  }

  search(options: { query?: string; industry?: string; minRating?: number }) {
    const all = this.registry.query({ visibility: "global" });
    return this.filter.filterAssets(all, {
      query: options.query,
      industries: options.industry ? [options.industry] : undefined,
      minRating: options.minRating
    });
  }

  install(assetId: string, projectId: string, manifest: any) {
    return this.distribution.installAsset(assetId, projectId, manifest);
  }

  fork(sourceAssetId: string, forkedAsset: MarketplaceAsset, orgId?: string) {
    return this.lineage.forkAsset(sourceAssetId, forkedAsset, orgId);
  }

  recommend(industry: string, goals: string[], audience: string[]) {
    return this.recommender.recommend({
      industry,
      businessGoals: goals,
      audience
    });
  }

  getLineageTree(assetId: string): string {
    return this.lineage.formatAsciiTree(assetId);
  }
}

