import {
  AssetPayload,
  CompatibilityConstraint,
  MarketplaceAsset,
  packageAssetVersion
} from "@sitespec/marketplace-core";
import { MarketplaceRegistry } from "@sitespec/marketplace-registry";
import { MarketplaceValidator } from "@sitespec/marketplace-validation";
import { LifecycleStateMachine } from "./lifecycle.js";

export interface PublicationSubmissionInput {
  asset: MarketplaceAsset;
  versionNumber: string;
  payload: AssetPayload;
  changelog: string;
  notes?: string;
  submittedBy: string;
}

export class PublicationSubmissionCoordinator {
  private lifecycle = new LifecycleStateMachine();

  constructor(
    private registry: MarketplaceRegistry,
    private validator: MarketplaceValidator
  ) {}

  submitAndPublish(input: PublicationSubmissionInput): MarketplaceAsset {
    const { asset, versionNumber, payload, changelog } = input;

    // 1. Run strict validation
    const validationReport = this.validator.validate(payload, asset.compatibility);
    if (!validationReport.passed) {
      throw new Error(
        `Pre-publication validation failed with ${validationReport.issues.length} issue(s): ` +
          validationReport.issues.map((i) => i.message).join("; ")
      );
    }

    // 2. Package sealed immutable version
    const versionRecord = packageAssetVersion(
      asset.id,
      versionNumber,
      payload,
      changelog,
      asset.compatibility,
      validationReport
    );

    // 3. Transition lifecycle
    asset.status = "published";
    asset.currentVersion = versionNumber;

    // 4. Save to registry
    this.registry.registerAsset(asset);
    this.registry.addVersion(versionRecord);

    return asset;
  }
}

