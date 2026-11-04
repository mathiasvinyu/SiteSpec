import { MarketplaceAsset } from "@sitespec/marketplace-core";
import { MarketplaceRegistry } from "@sitespec/marketplace-registry";
import { MarketplaceValidator } from "@sitespec/marketplace-validation";
import { PublicationSubmissionCoordinator } from "@sitespec/marketplace-publishing";

export interface GovernanceReviewEvent {
  eventId: string;
  assetId: string;
  version: string;
  eventType: "SUBMITTED" | "APPROVED" | "REJECTED" | "PUBLISHED";
  actor: string;
  timestamp: string;
  notes?: string;
}

export class MarketplaceGovernanceService {
  private auditLedger: GovernanceReviewEvent[] = [];

  constructor(
    private registry: MarketplaceRegistry,
    private coordinator: PublicationSubmissionCoordinator
  ) {}

  submitAssetForReview(
    asset: MarketplaceAsset,
    versionNumber: string,
    payload: any,
    changelog: string,
    submittedBy: string
  ): MarketplaceAsset {
    this.recordEvent({
      eventId: `gov-sub-${Date.now()}`,
      assetId: asset.id,
      version: versionNumber,
      eventType: "SUBMITTED",
      actor: submittedBy,
      timestamp: new Date().toISOString()
    });

    const published = this.coordinator.submitAndPublish({
      asset,
      versionNumber,
      payload,
      changelog,
      submittedBy
    });

    this.recordEvent({
      eventId: `gov-pub-${Date.now()}`,
      assetId: asset.id,
      version: versionNumber,
      eventType: "PUBLISHED",
      actor: "governance-engine",
      timestamp: new Date().toISOString()
    });

    return published;
  }

  recordEvent(event: GovernanceReviewEvent): void {
    this.auditLedger.push(event);
  }

  getAuditTrail(assetId?: string): GovernanceReviewEvent[] {
    if (!assetId) return [...this.auditLedger];
    return this.auditLedger.filter((e) => e.assetId === assetId);
  }
}

