import crypto from "node:crypto";
import type { DesignSystemBlueprint } from "@sitespec/design-blueprint";
import { DesignBlueprintValidator } from "@sitespec/design-blueprint";
import {
  BrandPersonalityEngine,
  VisualDirectionEngine,
  ColorStrategyEngine,
  TypographyEngine,
  SpacingEngine,
  ShapeElevationEngine,
  ComponentGuidanceEngine,
  AccessibilityAnalyzer,
} from "@sitespec/design-strategy";

export interface GenerateDesignSystemInput {
  businessProfile: {
    id?: string;
    profile_id?: string;
    business_name?: string;
    name?: string;
    business_summary?: string;
    industry?: string;
    business_category?: string;
    target_audience?: string;
  };
  architectureBlueprint: {
    id?: string;
    blueprint_id?: string;
    pages?: Array<{ id: string; title: string; route: string }>;
  };
  contentModelBlueprint: {
    id?: string;
    blueprint_id?: string;
    entities?: Array<{ name: string }>;
  };
}

export interface GenerateDesignSystemOptions {
  generatorVersion?: string;
}

export class DesignSystemEngine {
  private personalityEngine = new BrandPersonalityEngine();
  private directionEngine = new VisualDirectionEngine();
  private colorEngine = new ColorStrategyEngine();
  private typographyEngine = new TypographyEngine();
  private spacingEngine = new SpacingEngine();
  private shapeElevationEngine = new ShapeElevationEngine();
  private guidanceEngine = new ComponentGuidanceEngine();
  private a11yAnalyzer = new AccessibilityAnalyzer();
  private validator = new DesignBlueprintValidator();

  async generate(
    input: GenerateDesignSystemInput,
    options: GenerateDesignSystemOptions = {}
  ): Promise<DesignSystemBlueprint> {
    const bp = input.businessProfile;
    const ab = input.architectureBlueprint;
    const cb = input.contentModelBlueprint;

    const bpId = bp.id || bp.profile_id || "bp-unknown";
    const abId = ab.id || ab.blueprint_id || "ab-unknown";
    const cbId = cb.id || cb.blueprint_id || "cb-unknown";
    const name = bp.business_name || bp.name || "Enterprise";

    const context = {
      businessCategory: bp.business_category,
      industry: bp.industry,
      businessName: name,
      targetAudience: bp.target_audience,
    };

    // 1. Derive Brand Personality
    const brandPersonality = this.personalityEngine.derivePersonality(context);

    // 2. Derive Visual Direction
    const visualDirection = this.directionEngine.deriveVisualDirection(context, brandPersonality);

    // 3. Generate Design Tokens
    const colors = this.colorEngine.generatePalette(context, brandPersonality, visualDirection);
    const typography = this.typographyEngine.generateTypography(context, brandPersonality, visualDirection);
    const spacing = this.spacingEngine.generateSpacing(visualDirection);
    const radius = this.shapeElevationEngine.generateRadius(visualDirection);
    const shadows = this.shapeElevationEngine.generateShadows(visualDirection);

    const tokens = {
      colors,
      typography,
      spacing,
      radius,
      shadows,
    };

    // 4. Formulate Component Guidance
    const componentGuidance = this.guidanceEngine.generateGuidance(visualDirection, tokens);

    // 5. Evaluate Accessibility Standards
    const accessibility = this.a11yAnalyzer.analyzePalette(colors.palette);

    const now = new Date().toISOString();

    const blueprint: DesignSystemBlueprint = {
      schemaVersion: "1.0.0",
      id: crypto.randomUUID(),
      metadata: {
        name: `${name} Design System`,
        sourceBusinessProfileId: bpId,
        sourceArchitectureBlueprintId: abId,
        sourceContentModelBlueprintId: cbId,
        createdAt: now,
        updatedAt: now,
        generatorVersion: options.generatorVersion || "1.0.0",
      },
      brandPersonality,
      visualDirection,
      tokens,
      componentGuidance,
      accessibility,
      review: {
        status: "draft",
        revisions: [
          {
            revisionIndex: 1,
            timestamp: now,
            changesSummary: "Synthesized initial design system draft from business and architecture blueprints",
          },
        ],
      },
    };

    // Syntactic & Semantic Validation
    const validation = this.validator.validate(blueprint);
    if (!validation.valid) {
      const errMsgs = validation.syntactic.errors
        .map((e) => `${e.path}: ${e.message}`)
        .concat(validation.semantic?.errors.map((e) => `${e.path}: ${e.message}`) || [])
        .join("; ");
      throw new Error(`Generated invalid DesignSystemBlueprint: ${errMsgs}`);
    }

    return blueprint;
  }
}

