import {
  AssetType,
  MarketplaceAsset,
  PublisherTier,
  VisibilityScope
} from "@sitespec/marketplace-core";
import { SearchIndexer } from "./indexer.js";

export interface FacetedSearchFilter {
  query?: string;
  types?: AssetType[];
  industries?: string[];
  visibility?: VisibilityScope;
  publisherTiers?: PublisherTier[];
  minRating?: number;
  minDownloads?: number;
  sortBy?: "relevance" | "rating" | "downloads" | "recent";
}

export interface FacetedSearchResult {
  total: number;
  assets: MarketplaceAsset[];
  facets: {
    types: Record<string, number>;
    industries: Record<string, number>;
    visibilities: Record<string, number>;
  };
}

export class FacetedFilter {
  private indexer = new SearchIndexer();

  filterAssets(assets: MarketplaceAsset[], filter: FacetedSearchFilter): FacetedSearchResult {
    const facets = {
      types: {} as Record<string, number>,
      industries: {} as Record<string, number>,
      visibilities: {} as Record<string, number>
    };

    // Calculate raw facets
    assets.forEach((a) => {
      facets.types[a.type] = (facets.types[a.type] || 0) + 1;
      facets.visibilities[a.visibility] = (facets.visibilities[a.visibility] || 0) + 1;
      a.metadata.industryTags?.forEach((ind) => {
        facets.industries[ind] = (facets.industries[ind] || 0) + 1;
      });
    });

    const filtered = assets.filter((asset) => {
      if (filter.visibility && asset.visibility !== filter.visibility) return false;
      if (filter.types && filter.types.length > 0 && !filter.types.includes(asset.type))
        return false;
      if (
        filter.publisherTiers &&
        filter.publisherTiers.length > 0 &&
        !filter.publisherTiers.includes(asset.publisher.tier)
      ) {
        return false;
      }
      if (filter.minRating && asset.stats.rating < filter.minRating) return false;
      if (filter.minDownloads && asset.stats.downloads < filter.minDownloads) return false;
      if (filter.industries && filter.industries.length > 0) {
        const matchesIndustry = asset.metadata.industryTags?.some((i) =>
          filter.industries?.includes(i)
        );
        if (!matchesIndustry) return false;
      }

      if (filter.query && filter.query.trim().length > 0) {
        const tokens = this.indexer.indexAsset(asset);
        const queryTerms = filter.query.toLowerCase().split(/\s+/).filter(Boolean);
        const hasTerm = queryTerms.some((q) => tokens.some((t) => t.includes(q)));
        if (!hasTerm) return false;
      }

      return true;
    });

    // Sort
    if (filter.sortBy === "rating") {
      filtered.sort((a, b) => b.stats.rating - a.stats.rating);
    } else if (filter.sortBy === "downloads") {
      filtered.sort((a, b) => b.stats.downloads - a.stats.downloads);
    }

    return {
      total: filtered.length,
      assets: filtered,
      facets
    };
  }
}

