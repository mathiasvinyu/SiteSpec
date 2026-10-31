# Canonical Data Model: Design System Engine v1

**Branch**: `design-system-engine-v1` | **Date**: 2026-10-31 | **Spec**: [spec.md](./spec.md)

This document defines the canonical entities, schemas, and relationships of the `DesignSystemBlueprint`. All schemas are implemented using Zod in `packages/design-blueprint`.

```mermaid
erDiagram
    DesignSystemBlueprint ||--|| BrandPersonality : defines
    DesignSystemBlueprint ||--|| VisualDirection : defines
    DesignSystemBlueprint ||--|| DesignTokens : contains
    DesignSystemBlueprint ||--|{ ComponentGuidance : specifies
    DesignSystemBlueprint ||--|| AccessibilityReport : validates
    DesignSystemBlueprint ||--|| DesignReview : tracks
    DesignTokens ||--|| ColorSystem : includes
    DesignTokens ||--|| TypographySystem : includes
    DesignTokens ||--|| SpacingSystem : includes
    DesignTokens ||--|| RadiusSystem : includes
    DesignTokens ||--|| ShadowSystem : includes
```

---

## 1. Top-Level Specification: `DesignSystemBlueprint`

The root artifact representing the complete design system specification.

```typescript
interface DesignSystemBlueprint {
  schemaVersion: "1.0.0";
  id: string; // UUID v4
  metadata: BlueprintMetadata;
  brandPersonality: BrandPersonality;
  visualDirection: VisualDirection;
  tokens: DesignTokens;
  componentGuidance: Record<ComponentFamily, ComponentGuidance>;
  accessibility: AccessibilityReport;
  review: DesignReview;
}

interface BlueprintMetadata {
  name: string;
  sourceBusinessProfileId: string;
  sourceArchitectureBlueprintId: string;
  sourceContentModelBlueprintId: string;
  createdAt: string; // ISO 8601
  updatedAt: string; // ISO 8601
  generatorVersion: string;
  contentHash?: string; // SHA-256 upon approval
}
```

---

## 2. Brand Personality & Visual Direction

```typescript
type PersonalityTrait =
  | "professional"
  | "premium"
  | "trusted"
  | "modern"
  | "friendly"
  | "authoritative"
  | "innovative"
  | "corporate"
  | "minimalist"
  | "bold"
  | "editorial"
  | "accessible";

interface BrandPersonality {
  primaryTraits: PersonalityTrait[]; // 2-4 primary traits
  brandVoice: {
    adjectives: string[];
    toneDescription: string;
    targetAudienceResonance: string;
  };
  designPrinciples: Array<{
    title: string;
    statement: string;
    implication: string;
  }>;
  selectionRationale: string;
}

type VisualStyle =
  | "corporate-clean"
  | "modern-minimal"
  | "luxury-editorial"
  | "bold-expressive"
  | "warm-approachable"
  | "technical-precision";

type LayoutDensity = "compact" | "comfortable" | "spacious";

interface VisualDirection {
  style: VisualStyle;
  density: LayoutDensity;
  visualRhythm: {
    baselineGridUnit: number; // e.g. 4 or 8 (px)
    verticalSpacingPreference: "tight" | "balanced" | "open";
  };
  surfacePhilosophy: {
    useElevation: boolean;
    useBorders: boolean;
    useGlassmorphism: boolean;
    contrastPreference: "subtle" | "high-contrast";
  };
  rationale: string;
}
```

---

## 3. Design Tokens

### 3.1 Color System
```typescript
interface ColorToken {
  hex: string;
  hsl?: string;
  role: string;
  description?: string;
}

interface ColorSystem {
  palette: {
    primary: {
      base: ColorToken;
      hover?: ColorToken;
      active?: ColorToken;
      contrastText: ColorToken;
    };
    secondary: {
      base: ColorToken;
      hover?: ColorToken;
      active?: ColorToken;
      contrastText: ColorToken;
    };
    accent: {
      base: ColorToken;
      contrastText: ColorToken;
    };
    neutrals: {
      background: ColorToken;
      surface: ColorToken;
      surfaceMuted: ColorToken;
      border: ColorToken;
      borderMuted: ColorToken;
      textPrimary: ColorToken;
      textSecondary: ColorToken;
      textMuted: ColorToken;
    };
    semantic: {
      success: { base: ColorToken; contrastText: ColorToken };
      warning: { base: ColorToken; contrastText: ColorToken };
      danger: { base: ColorToken; contrastText: ColorToken };
      info: { base: ColorToken; contrastText: ColorToken };
    };
  };
  rationale: string;
}
```

### 3.2 Typography System
```typescript
type FontCategory = "humanist-sans" | "geometric-sans" | "editorial-serif" | "transitional-serif" | "monospace";

interface TypographyScaleStep {
  fontSize: string;    // e.g. "2.25rem" / "36px"
  lineHeight: string;  // e.g. "1.2"
  letterSpacing?: string; // e.g. "-0.02em"
  fontWeight: number;  // 400, 500, 600, 700
}

interface TypographySystem {
  fontFamilies: {
    heading: {
      category: FontCategory;
      suggestedFamily: string; // e.g. "Inter", "Playfair Display"
      fallbackStack: string[];
    };
    body: {
      category: FontCategory;
      suggestedFamily: string;
      fallbackStack: string[];
    };
    accent?: {
      category: FontCategory;
      suggestedFamily: string;
      fallbackStack: string[];
    };
  };
  modularScale: {
    ratio: number; // e.g. 1.2 (Minor Third), 1.25 (Major Third), 1.333 (Perfect Fourth)
    baseFontSize: string; // e.g. "16px"
  };
  scale: {
    display: TypographyScaleStep;
    h1: TypographyScaleStep;
    h2: TypographyScaleStep;
    h3: TypographyScaleStep;
    h4: TypographyScaleStep;
    h5: TypographyScaleStep;
    h6: TypographyScaleStep;
    bodyLarge: TypographyScaleStep;
    body: TypographyScaleStep;
    bodySmall: TypographyScaleStep;
    caption: TypographyScaleStep;
  };
  rationale: string;
}
```

### 3.3 Spacing, Radius, and Shadow Systems
```typescript
interface SpacingSystem {
  baseUnit: number; // 4 or 8 (px)
  scale: {
    xxs: string; // "4px"
    xs: string;  // "8px"
    sm: string;  // "12px"
    md: string;  // "16px"
    lg: string;  // "24px"
    xl: string;  // "32px"
    xxl: string; // "48px"
    xxxl: string;// "64px"
  };
  containerConstraints: {
    narrow: string;   // e.g. "768px"
    standard: string; // e.g. "1200px"
    wide: string;     // e.g. "1440px"
  };
}

interface RadiusSystem {
  scale: {
    none: string; // "0px"
    sm: string;   // "4px"
    md: string;   // "8px"
    lg: string;   // "16px"
    full: string; // "9999px"
  };
}

interface ShadowDefinition {
  boxShadow: string; // e.g. "0 1px 3px rgba(0,0,0,0.1)"
  elevationLevel: number;
}

interface ShadowSystem {
  tiers: {
    none: ShadowDefinition;
    low: ShadowDefinition;
    medium: ShadowDefinition;
    high: ShadowDefinition;
  };
}

interface DesignTokens {
  colors: ColorSystem;
  typography: TypographySystem;
  spacing: SpacingSystem;
  radius: RadiusSystem;
  shadows: ShadowSystem;
}
```

---

## 4. Component Style Guidance

```typescript
type ComponentFamily =
  | "hero"
  | "card"
  | "testimonial"
  | "cta"
  | "form"
  | "navigation"
  | "footer"
  | "content-section";

interface ComponentGuidance {
  family: ComponentFamily;
  visualHierarchy: "primary" | "secondary" | "subtle";
  backgroundTreatment: "neutral-surface" | "primary-tint" | "muted" | "transparent";
  borderStyle: "none" | "subtle" | "prominent";
  radiusTier: "none" | "sm" | "md" | "lg" | "full";
  shadowTier: "none" | "low" | "medium" | "high";
  layoutDensity: "compact" | "comfortable" | "spacious";
  roleColorBindings: {
    backgroundToken: string;
    foregroundToken: string;
    accentToken?: string;
  };
  designIntentNotes: string;
}
```

---

## 5. Accessibility Standards & Scoring

```typescript
interface ContrastPairingResult {
  foregroundRole: string;
  backgroundRole: string;
  foregroundColor: string;
  backgroundColor: string;
  contrastRatio: number;
  wcagAANormalText: boolean; // >= 4.5:1
  wcagAALargeText: boolean;  // >= 3.0:1
  wcagAAANormalText: boolean;// >= 7.0:1
}

interface AccessibilityReport {
  overallCompliance: "AA" | "AAA" | "non-compliant";
  pairings: ContrastPairingResult[];
  typographyStandards: {
    minimumBodyFontSize: string; // e.g. "16px"
    minimumContrastRatioBody: number; // 4.5
    minimumLineHeightBody: number;    // 1.5
  };
  interactiveStandards: {
    minimumTouchTarget: string; // "44x44px"
    focusIndicatorRequired: boolean;
  };
  warnings: string[];
}
```

---

## 6. Review & Approval Lifecycle

```typescript
type ReviewStatus = "draft" | "in-review" | "changes-requested" | "approved";

interface ReviewRevision {
  revisionIndex: number;
  timestamp: string;
  reviewerId?: string;
  changesSummary: string;
}

interface DesignReview {
  status: ReviewStatus;
  revisions: ReviewRevision[];
  approvedBy?: string;
  approvedAt?: string;
  notes?: string;
}
```

