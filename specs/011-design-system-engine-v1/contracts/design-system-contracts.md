# Contracts & Interfaces: Design System Engine v1

**Branch**: `design-system-engine-v1` | **Date**: 2026-10-31 | **Spec**: [spec.md](./spec.md)

This document specifies the TypeScript service and engine contracts across `packages/design-blueprint`, `packages/design-strategy`, and `packages/design-system`.

---

## 1. Blueprint Validation Service (`packages/design-blueprint`)

```typescript
export interface SyntacticValidationResult {
  valid: boolean;
  errors: Array<{
    path: string;
    message: string;
    code: string;
  }>;
}

export interface SemanticValidationResult {
  valid: boolean;
  errors: Array<{
    path: string;
    message: string;
    rule: string;
  }>;
  warnings: Array<{
    path: string;
    message: string;
  }>;
}

export interface IDesignBlueprintValidator {
  validateSyntactic(blueprint: unknown): SyntacticValidationResult;
  validateSemantic(blueprint: DesignSystemBlueprint): SemanticValidationResult;
  validate(blueprint: unknown): {
    valid: boolean;
    syntactic: SyntacticValidationResult;
    semantic?: SemanticValidationResult;
  };
}

export interface IContrastValidator {
  calculateRatio(foregroundHex: string, backgroundHex: string): number;
  evaluatePairing(
    foregroundRole: string,
    foregroundHex: string,
    backgroundRole: string,
    backgroundHex: string
  ): ContrastPairingResult;
  evaluatePalette(palette: ColorSystem["palette"]): AccessibilityReport;
}
```

---

## 2. Strategy Engine Contracts (`packages/design-strategy`)

```typescript
export interface GenerationContext {
  businessProfile: BusinessProfile;
  architectureBlueprint: ArchitectureBlueprint;
  contentModelBlueprint: ContentModelBlueprint;
}

export interface IBrandPersonalityEngine {
  derivePersonality(context: GenerationContext): BrandPersonality;
}

export interface IVisualDirectionEngine {
  deriveVisualDirection(
    context: GenerationContext,
    personality: BrandPersonality
  ): VisualDirection;
}

export interface IColorStrategyEngine {
  generatePalette(
    context: GenerationContext,
    personality: BrandPersonality,
    direction: VisualDirection
  ): ColorSystem;
}

export interface ITypographyEngine {
  generateTypography(
    context: GenerationContext,
    personality: BrandPersonality,
    direction: VisualDirection
  ): TypographySystem;
}

export interface ISpacingEngine {
  generateSpacing(direction: VisualDirection): SpacingSystem;
}

export interface IShapeElevationEngine {
  generateRadius(direction: VisualDirection): RadiusSystem;
  generateShadows(direction: VisualDirection): ShadowSystem;
}

export interface IComponentGuidanceEngine {
  generateGuidance(
    context: GenerationContext,
    tokens: DesignTokens,
    direction: VisualDirection
  ): Record<ComponentFamily, ComponentGuidance>;
}
```

---

## 3. Orchestration & Review Service Contracts (`packages/design-system`)

```typescript
export interface GenerateDesignSystemOptions {
  generatorVersion?: string;
  archetypeOverride?: string;
}

export interface IDesignSystemEngine {
  generate(
    context: GenerationContext,
    options?: GenerateDesignSystemOptions
  ): Promise<DesignSystemBlueprint>;
}

export interface TokenOverrideInput {
  colorOverrides?: Partial<ColorSystem["palette"]>;
  fontFamilyOverrides?: Partial<TypographySystem["fontFamilies"]>;
  layoutDensityOverride?: LayoutDensity;
}

export interface IDesignReviewService {
  startReview(blueprint: DesignSystemBlueprint, reviewerId: string): DesignSystemBlueprint;
  applyOverrides(
    blueprint: DesignSystemBlueprint,
    overrides: TokenOverrideInput,
    reviewerId: string,
    summary: string
  ): DesignSystemBlueprint;
  requestChanges(
    blueprint: DesignSystemBlueprint,
    reviewerId: string,
    notes: string
  ): DesignSystemBlueprint;
  approve(
    blueprint: DesignSystemBlueprint,
    reviewerId: string,
    notes?: string
  ): DesignSystemBlueprint;
}
```

