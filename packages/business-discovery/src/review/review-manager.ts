import { BusinessProfile, GapRecord, AssumptionRecord } from '../types/business-profile.js';
import { ConfidenceEvaluator } from '../engine/confidence-evaluator.js';
import { BusinessProfileSchema } from '../schemas/business-profile.schema.js';

export interface CanApproveResult {
  canApprove: boolean;
  blockingReasons: string[];
}

export class ProfileReviewManager {
  constructor(private readonly evaluator: ConfidenceEvaluator) {}

  updateField<T>(
    profile: BusinessProfile,
    fieldPath: string,
    value: T,
    _reviewerId: string
  ): BusinessProfile {
    const updated = JSON.parse(JSON.stringify(profile)) as BusinessProfile;

    // Mutate field path
    const parts = fieldPath.split('.');
    let curr: Record<string, unknown> = updated as unknown as Record<string, unknown>;
    for (let i = 0; i < parts.length - 1; i++) {
      curr = curr[parts[i]] as Record<string, unknown>;
    }
    curr[parts[parts.length - 1]] = value;

    // Recalculate confidence & update metadata
    updated.metadata.updatedAt = new Date().toISOString();
    updated.metadata.version += 1;
    updated.metadata.status = 'under_review';
    updated.confidenceReport = this.evaluator.evaluate(updated);

    return updated;
  }

  verifyAssumption(
    profile: BusinessProfile,
    assumptionId: string,
    accepted: boolean,
    _reviewerId: string
  ): BusinessProfile {
    const updated = JSON.parse(JSON.stringify(profile)) as BusinessProfile;
    const assumption = updated.confidenceReport.assumptions.find((a: AssumptionRecord) => a.id === assumptionId);
    if (assumption) {
      assumption.verified = accepted;
    }
    updated.metadata.updatedAt = new Date().toISOString();
    return updated;
  }

  canApprove(profile: BusinessProfile): CanApproveResult {
    const blockingReasons: string[] = [];

    const criticalGaps = profile.confidenceReport.missingInformation.filter(
      (gap: GapRecord) => gap.importance === 'critical'
    );

    if (criticalGaps.length > 0) {
      for (const gap of criticalGaps) {
        blockingReasons.push(`Critical gap unresolved: ${gap.field} (${gap.impactDescription})`);
      }
    }

    if (!profile.overview.name || profile.overview.name.trim().length === 0) {
      blockingReasons.push('Business name must not be empty.');
    }

    const servicesCount = profile.offerings?.services?.length || 0;
    const productsCount = profile.offerings?.products?.length || 0;
    if (servicesCount === 0 && productsCount === 0) {
      blockingReasons.push('Business must offer at least one service or product.');
    }

    return {
      canApprove: blockingReasons.length === 0,
      blockingReasons
    };
  }

  approve(
    profile: BusinessProfile,
    approval: { approvedBy: string; notes?: string }
  ): BusinessProfile {
    const check = this.canApprove(profile);
    if (!check.canApprove) {
      throw new Error(`Cannot approve profile: ${check.blockingReasons.join('; ')}`);
    }

    const now = new Date().toISOString();
    const approved: BusinessProfile = {
      ...profile,
      metadata: {
        ...profile.metadata,
        status: 'approved',
        updatedAt: now,
        version: profile.metadata.version + 1,
        approval: {
          approvedBy: approval.approvedBy,
          approvedAt: now,
          approvalNotes: approval.notes
        }
      }
    };

    // Strict schema gate check
    return BusinessProfileSchema.parse(approved);
  }
}

