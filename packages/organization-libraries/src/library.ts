import { MarketplaceAsset, VisibilityScope } from "@sitespec/marketplace-core";
import { MarketplaceRegistry } from "@sitespec/marketplace-registry";
import { LibraryAccessPolicy, LibraryPolicy, UserContext } from "./policy.js";

export interface OrganizationLibraryRecord {
  libraryId: string;
  organizationId: string;
  name: string;
  scope: VisibilityScope;
  assetIds: string[];
  policy: LibraryPolicy;
}

export class OrganizationLibraryService {
  private libraries = new Map<string, OrganizationLibraryRecord>();
  private policy = new LibraryAccessPolicy();

  constructor(private registry: MarketplaceRegistry) {}

  createLibrary(
    libraryId: string,
    organizationId: string,
    name: string,
    policy: Partial<LibraryPolicy> = {}
  ): OrganizationLibraryRecord {
    const record: OrganizationLibraryRecord = {
      libraryId,
      organizationId,
      name,
      scope: "organization",
      assetIds: [],
      policy: {
        allowPublicPromotion: policy.allowPublicPromotion ?? true,
        requireMandatoryReviews: policy.requireMandatoryReviews ?? true,
        minApprovers: policy.minApprovers ?? 1
      }
    };
    this.libraries.set(libraryId, record);
    return record;
  }

  addAssetToLibrary(libraryId: string, asset: MarketplaceAsset, user: UserContext): void {
    const lib = this.libraries.get(libraryId);
    if (!lib) throw new Error(`Library not found: ${libraryId}`);
    if (!this.policy.canAccess(lib.scope, lib.organizationId, undefined, user)) {
      throw new Error(`Unauthorized: User cannot access organization library ${libraryId}`);
    }

    asset.visibility = "organization";
    this.registry.registerAsset(asset);
    if (!lib.assetIds.includes(asset.id)) {
      lib.assetIds.push(asset.id);
    }
  }

  getLibraryAssets(libraryId: string, user: UserContext): MarketplaceAsset[] {
    const lib = this.libraries.get(libraryId);
    if (!lib) throw new Error(`Library not found: ${libraryId}`);
    if (!this.policy.canAccess(lib.scope, lib.organizationId, undefined, user)) {
      throw new Error(`Unauthorized: User cannot access organization library ${libraryId}`);
    }

    return lib.assetIds
      .map((id) => this.registry.getAssetById(id))
      .filter((a): a is MarketplaceAsset => !!a);
  }
}

