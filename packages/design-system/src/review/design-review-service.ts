import crypto from "node:crypto";
import type {
  DesignSystemBlueprint,
  ColorSystem,
  TypographySystem,
  LayoutDensity,
} from "@sitespec/design-blueprint";
import { DesignBlueprintValidator } from "@sitespec/design-blueprint";

export interface TokenOverrideInput {
  colorOverrides?: Partial<ColorSystem["palette"]>;
  modularRatioOverride?: number;
  layoutDensityOverride?: LayoutDensity;
}

export class DesignReviewService {
  private validator = new DesignBlueprintValidator();

  startReview(blueprint: DesignSystemBlueprint, reviewerId: string): DesignSystemBlueprint {
    const updated: DesignSystemBlueprint = {
      ...blueprint,
      metadata: {
        ...blueprint.metadata,
        updatedAt: new Date().toISOString(),
      },
      review: {
        ...blueprint.review,
        status: "in-review",
        revisions: [
          ...blueprint.review.revisions,
          {
            revisionIndex: blueprint.review.revisions.length + 1,
            timestamp: new Date().toISOString(),
            reviewerId,
            changesSummary: "Moved status to in-review",
          },
        ],
      },
    };

    return updated;
  }

  applyOverrides(
    blueprint: DesignSystemBlueprint,
    overrides: TokenOverrideInput,
    reviewerId: string,
    summary: string
  ): DesignSystemBlueprint {
    const cloned: DesignSystemBlueprint = JSON.parse(JSON.stringify(blueprint));

    if (overrides.colorOverrides) {
      cloned.tokens.colors.palette = {
        ...cloned.tokens.colors.palette,
        ...overrides.colorOverrides,
      };
    }

    if (overrides.modularRatioOverride) {
      cloned.tokens.typography.modularScale.ratio = overrides.modularRatioOverride;
    }

    if (overrides.layoutDensityOverride) {
      cloned.visualDirection.density = overrides.layoutDensityOverride;
      for (const item of Object.values(cloned.componentGuidance)) {
        if (item) {
          item.layoutDensity = overrides.layoutDensityOverride;
        }
      }
    }

    cloned.metadata.updatedAt = new Date().toISOString();
    cloned.review.status = "in-review";
    cloned.review.revisions.push({
      revisionIndex: cloned.review.revisions.length + 1,
      timestamp: new Date().toISOString(),
      reviewerId,
      changesSummary: summary,
    });

    const validation = this.validator.validate(cloned);
    if (!validation.valid) {
      const errMsgs = validation.syntactic.errors
        .map((e) => `${e.path}: ${e.message}`)
        .concat(validation.semantic?.errors.map((e) => `${e.path}: ${e.message}`) || [])
        .join("; ");
      throw new Error(`Cannot apply overrides: Blueprint becomes invalid (${errMsgs})`);
    }

    return cloned;
  }

  requestChanges(
    blueprint: DesignSystemBlueprint,
    reviewerId: string,
    notes: string
  ): DesignSystemBlueprint {
    return {
      ...blueprint,
      metadata: {
        ...blueprint.metadata,
        updatedAt: new Date().toISOString(),
      },
      review: {
        ...blueprint.review,
        status: "changes-requested",
        notes,
        revisions: [
          ...blueprint.review.revisions,
          {
            revisionIndex: blueprint.review.revisions.length + 1,
            timestamp: new Date().toISOString(),
            reviewerId,
            changesSummary: `Changes requested: ${notes}`,
          },
        ],
      },
    };
  }

  approve(
    blueprint: DesignSystemBlueprint,
    reviewerId: string,
    notes?: string
  ): DesignSystemBlueprint {
    const timestamp = new Date().toISOString();

    const candidate: DesignSystemBlueprint = {
      ...blueprint,
      metadata: {
        ...blueprint.metadata,
        updatedAt: timestamp,
      },
      review: {
        ...blueprint.review,
        status: "approved",
        approvedBy: reviewerId,
        approvedAt: timestamp,
        notes: notes || blueprint.review.notes,
        revisions: [
          ...blueprint.review.revisions,
          {
            revisionIndex: blueprint.review.revisions.length + 1,
            timestamp,
            reviewerId,
            changesSummary: "Blueprint formally approved",
          },
        ],
      },
    };

    // Calculate content hash of tokens, personality, and direction
    const payload = JSON.stringify({
      brandPersonality: candidate.brandPersonality,
      visualDirection: candidate.visualDirection,
      tokens: candidate.tokens,
      componentGuidance: candidate.componentGuidance,
    });
    const hash = crypto.createHash("sha256").update(payload).digest("hex");
    candidate.metadata.contentHash = hash;

    const validation = this.validator.validate(candidate);
    if (!validation.valid) {
      const errMsgs = validation.syntactic.errors
        .map((e) => `${e.path}: ${e.message}`)
        .concat(validation.semantic?.errors.map((e) => `${e.path}: ${e.message}`) || [])
        .join("; ");
      throw new Error(`Cannot approve invalid blueprint: ${errMsgs}`);
    }

    return candidate;
  }
}
