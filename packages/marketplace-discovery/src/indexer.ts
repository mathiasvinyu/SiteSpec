import { MarketplaceAsset } from "@sitespec/marketplace-core";
import { MarketplaceRegistry } from "@sitespec/marketplace-registry";

export class SearchIndexer {
  indexAsset(asset: MarketplaceAsset): string[] {
    const tokens = new Set<string>();
    const add = (str?: string) => {
      if (!str) return;
      str
        .toLowerCase()
        .replace(/[^a-z0-9\s]/g, " ")
        .split(/\s+/)
        .filter((w) => w.length > 1)
        .forEach((w) => tokens.add(w));
    };

    add(asset.name);
    add(asset.slug);
    add(asset.type);
    add(asset.metadata.title);
    add(asset.metadata.description);
    asset.metadata.industryTags?.forEach(add);
    asset.metadata.keywords?.forEach(add);
    asset.metadata.audienceTags?.forEach(add);

    return Array.from(tokens);
  }
}

