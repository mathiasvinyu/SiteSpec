---
description: "Task list for Design System Engine v1 implementation"
---

# Tasks: Design System Engine v1

**Input**: Design documents from `/specs/011-design-system-engine-v1/`  
**Prerequisites**: [plan.md](./plan.md) (required), [spec.md](./spec.md) (required), [data-model.md](./data-model.md), [contracts/design-system-contracts.md](./contracts/design-system-contracts.md), [research.md](./research.md), [quickstart.md](./quickstart.md)

## Organization & Execution Rules

- **Format**: `- [X] [TaskID] [P?] [Story?] Description with exact file paths`
- **[P]**: Can run in parallel (different files, no conflicting dependencies)
- **[Story]**: User story identifier (`[US1]`, `[US2]`, `[US3]`, `[US4]`, `[US5]`)
- **Key Principle for M1 Foundation**: Establish the technology-independent `DesignSystemBlueprint` canonical domain model, Zod validation schemas, token primitives, and review contracts as a first-class specification before synthesizing design tokens.
- **Strict Boundary**: Zero CSS, Astro code, Tailwind configurations, or UI rendering implementations. The blueprint specifies design intent and tokens only.

---

## Phase 1: Setup (Package Initialization & Workspace Integration)

**Purpose**: Establish `packages/design-blueprint`, `packages/design-strategy`, and `packages/design-system` monorepo structure, TypeScript configurations, dependencies, and test runner configurations.

- [X] T001 Initialize package structure and manifest for `packages/design-blueprint/package.json`
- [X] T002 [P] Initialize TypeScript build configuration for `packages/design-blueprint/tsconfig.json`
- [X] T003 Initialize package structure and manifest for `packages/design-strategy/package.json` with workspace dependency on `@sitespec/design-blueprint`
- [X] T004 [P] Initialize TypeScript build configuration for `packages/design-strategy/tsconfig.json`
- [X] T005 Initialize package structure and manifest for `packages/design-system/package.json` with workspace dependencies on `@sitespec/design-blueprint`, `@sitespec/design-strategy`, `@sitespec/business-discovery`, `@sitespec/architecture-blueprint`, and `@sitespec/content-blueprint`
- [X] T006 [P] Initialize TypeScript build configuration for `packages/design-system/tsconfig.json`
- [X] T007 [P] Setup Vitest test runner configurations in `packages/design-blueprint/vitest.config.ts`, `packages/design-strategy/vitest.config.ts`, and `packages/design-system/vitest.config.ts`

---

## Phase 2: Foundational (Epic 1: Design Blueprint Foundation & Two-Tier Validation)

**Purpose**: Core domain schemas, token primitives, accessibility report schemas, review models, and two-tier validators in `packages/design-blueprint` that MUST be complete before planning engines run.

### Domain Schemas & Token Primitives
- [X] T008 [P] Implement Blueprint Metadata & Review schemas (`id`, `schemaVersion` "1.0.0", `name`, `sourceBusinessProfileId`, `sourceArchitectureBlueprintId`, `sourceContentModelBlueprintId`, `createdAt`, `updatedAt`, `generatorVersion`, `contentHash`, `status` enum `draft` | `in-review` | `changes-requested` | `approved`, `revisions`) in `packages/design-blueprint/src/schemas/metadata.schema.ts`
- [X] T009 [P] Implement Brand Personality and Visual Direction schemas (`primaryTraits`, `brandVoice`, `designPrinciples`, `selectionRationale`, `style` enum `corporate-clean` | `modern-minimal` | `luxury-editorial` | `bold-expressive` | `warm-approachable` | `technical-precision`, `density` enum `compact` | `comfortable` | `spacious`, `visualRhythm`, `surfacePhilosophy`) in `packages/design-blueprint/src/schemas/personality.schema.ts` and `packages/design-blueprint/src/schemas/visual-direction.schema.ts`
- [X] T010 [P] Implement Color System token schemas (`ColorToken` with `hex`, `hsl`, `role`, `description`; palette tiers `primary`, `secondary`, `accent`, `neutrals`, `semantic` success/warning/danger/info with required contrast text tokens) in `packages/design-blueprint/src/schemas/tokens/color.schema.ts`
- [X] T011 [P] Implement Typography System token schemas (`FontCategory` enum `humanist-sans` | `geometric-sans` | `editorial-serif` | `transitional-serif` | `monospace`, `TypographyScaleStep` with `fontSize`, `lineHeight`, `letterSpacing`, `fontWeight`, modular scale ratio, scale steps `display`, `h1`-`h6`, `bodyLarge`, `body`, `bodySmall`, `caption`) in `packages/design-blueprint/src/schemas/tokens/typography.schema.ts`
- [X] T012 [P] Implement Spacing, Radius, and Shadow token schemas (`SpacingSystem` with base unit and scale `xxs` through `xxxl` plus container constraints; `RadiusSystem` scale `none`, `sm`, `md`, `lg`, `full`; `ShadowSystem` tiers `none`, `low`, `medium`, `high`) in `packages/design-blueprint/src/schemas/tokens/spacing.schema.ts`, `packages/design-blueprint/src/schemas/tokens/radius.schema.ts`, and `packages/design-blueprint/src/schemas/tokens/shadow.schema.ts`
- [X] T013 [P] Implement Component Guidance schema (`ComponentFamily` enum `hero` | `card` | `testimonial` | `cta` | `form` | `navigation` | `footer` | `content-section`, `visualHierarchy`, `backgroundTreatment`, `borderStyle`, `radiusTier`, `shadowTier`, `layoutDensity`, `roleColorBindings`, `designIntentNotes`) in `packages/design-blueprint/src/schemas/component-guidance.schema.ts`
- [X] T014 [P] Implement Accessibility Standards & Report schema (`overallCompliance` enum `AA` | `AAA` | `non-compliant`, `ContrastPairingResult`, `typographyStandards`, `interactiveStandards`, `warnings`) in `packages/design-blueprint/src/schemas/accessibility.schema.ts`
- [X] T015 Implement root `DesignSystemBlueprint` schema composing metadata, personality, visual direction, design tokens, component guidance, accessibility, and review state in `packages/design-blueprint/src/schemas/blueprint.schema.ts`
- [X] T016 [P] Export TypeScript interfaces and inferred types in `packages/design-blueprint/src/types/index.ts`

### Validation & Accessibility Algorithms
- [X] T017 [P] Implement relative luminance calculation ($L = 0.2126R + 0.7152G + 0.0722B$) and WCAG 2.1 contrast ratio algorithm in `packages/design-blueprint/src/validation/contrast-validator.ts`
- [X] T018 [P] Implement syntactic validator parsing raw blueprints with Zod and returning structured diagnostics in `packages/design-blueprint/src/validation/syntactic-validator.ts`
- [X] T019 [P] Implement semantic consistency validator (checking token cross-references in component guidance, verifying font scale progression, and detecting missing contrast pairs) in `packages/design-blueprint/src/validation/semantic-validator.ts`
- [X] T020 [P] Implement technology leakage linting validator (asserting zero occurrences of `tailwind`, `astro`, `react`, `class=`, `className`, `css_var`, `style=`) in `packages/design-blueprint/src/validation/leakage-validator.ts`
- [X] T021 Implement composite `DesignBlueprintValidator` combining syntactic, semantic, contrast, and leakage validators in `packages/design-blueprint/src/validation/index.ts`
- [X] T022 [P] Unit tests for schema validation and error reporting in `packages/design-blueprint/tests/schema.test.ts`
- [X] T023 [P] Unit tests for WCAG contrast calculations and threshold evaluations in `packages/design-blueprint/tests/contrast.test.ts`
- [X] T024 [P] Unit tests for semantic referential integrity and leakage prevention in `packages/design-blueprint/tests/semantic-validation.test.ts`
- [X] T025 Export public API of `packages/design-blueprint/src/index.ts`

**Checkpoint**: Canonical Design System Blueprint schemas and two-tier validators complete.

---

## Phase 3: User Story 1 - Brand Personality & Visual Direction Formulation (Priority: P1) 🎯 MVP

**Goal**: Transform Business Profile positioning, target audience, and industry context into explicit Brand Personality traits, voice attributes, and high-level Visual Direction guidelines.

**Independent Test**: Supply varied `BusinessProfile` fixtures to `BrandPersonalityEngine` and `VisualDirectionEngine`, asserting that personality traits (e.g. "authoritative", "premium" for corporate law; "friendly", "accessible" for pediatric clinic) and visual styles ("corporate-clean", "warm-approachable") are deterministically derived with explicit rationale.

### Tests for User Story 1
- [X] T026 [P] [US1] Unit test for brand personality trait derivation and rationale generation in `packages/design-strategy/tests/personality.test.ts`
- [X] T027 [P] [US1] Unit test for visual direction, density, and rhythm synthesis in `packages/design-strategy/tests/visual-direction.test.ts`

### Implementation for User Story 1
- [X] T028 [P] [US1] Implement industry archetype mapping rules and personality scoring tables in `packages/design-strategy/src/personality/archetype-mappings.ts`
- [X] T029 [US1] Implement `BrandPersonalityEngine` deriving primary traits, brand voice adjectives, tone descriptions, and design principles in `packages/design-strategy/src/personality/brand-personality-engine.ts`
- [X] T030 [US1] Implement `VisualDirectionEngine` determining visual style, layout density, baseline grid rhythm, and surface philosophy in `packages/design-strategy/src/direction/visual-direction-engine.ts`

**Checkpoint**: Brand personality and visual direction engines functional and independently verified.

---

## Phase 4: User Story 2 - Comprehensive Design Token System Generation (Priority: P2)

**Goal**: Synthesize full, portable Design Tokens (Color systems, Typography hierarchies, Spacing scales, Radius tiers, and Shadow elevations) based on brand personality and visual direction.

**Independent Test**: Run `ColorStrategyEngine`, `TypographyEngine`, `SpacingEngine`, and `ShapeElevationEngine` against personality and direction configurations, asserting that all generated color roles, modular typography scales, spacing progressions, and elevation tiers validate against schema constraints.

### Tests for User Story 2
- [X] T031 [P] [US2] Unit test for color palette generation, role assignment, and contrast pairing in `packages/design-strategy/tests/color-strategy.test.ts`
- [X] T032 [P] [US2] Unit test for modular typography scale calculation and font pairing selection in `packages/design-strategy/tests/typography.test.ts`
- [X] T033 [P] [US2] Unit test for spacing progression, container widths, radius scales, and shadow tiers in `packages/design-strategy/tests/spacing-elevation.test.ts`

### Implementation for User Story 2
- [X] T034 [P] [US2] Implement color harmonization heuristics and palette generator (primary, secondary, accent, neutral scales, semantic status colors) in `packages/design-strategy/src/tokens/color-strategy-engine.ts`
- [X] T035 [P] [US2] Implement typography scale generator (modular ratio formulas, font category pairings, line heights, font weights) in `packages/design-strategy/src/tokens/typography-engine.ts`
- [X] T036 [P] [US2] Implement spacing scale and layout container constraint generator in `packages/design-strategy/src/tokens/spacing-engine.ts`
- [X] T037 [P] [US2] Implement corner radius and shadow elevation generator in `packages/design-strategy/src/tokens/shape-elevation-engine.ts`

**Checkpoint**: Design token generation engines complete and producing portable, schema-valid tokens.

---

## Phase 5: User Story 3 - Component Style Intent & Section Guidance Formulation (Priority: P3)

**Goal**: Formulate stylistic treatment intent for UI component families (Hero, Cards, Testimonials, CTAs, Forms, Navigation, Footers, Content Sections) linking components to token roles without emitting framework code.

**Independent Test**: Supply blueprints with varied sections and content models to `ComponentGuidanceEngine`, asserting that comprehensive guidance (hierarchy, background treatment, border style, density, and role color bindings) is generated for each component family.

### Tests for User Story 3
- [X] T038 [P] [US3] Unit test for component guidance mapping across section types and content archetypes in `packages/design-strategy/tests/component-guidance.test.ts`

### Implementation for User Story 3
- [X] T039 [US3] Implement component intent rules for Hero, Card, CTA, Testimonial, Form, Navigation, Footer, and Content Sections in `packages/design-strategy/src/guidance/component-guidance-rules.ts`
- [X] T040 [US3] Implement `ComponentGuidanceEngine` resolving visual treatments and token bindings in `packages/design-strategy/src/guidance/component-guidance-engine.ts`
- [X] T041 Export public API of `packages/design-strategy/src/index.ts`

**Checkpoint**: Component guidance system fully operational and emitting clean, declarative intent.

---

## Phase 6: User Story 4 - Built-In Accessibility Standards & Contrast Verification (Priority: P4)

**Goal**: Automate accessibility standards verification directly within the design generation pipeline, calculating WCAG 2.1 AA/AAA contrast for all text-on-surface pairings and checking minimum typography sizing.

**Independent Test**: Evaluate generated palettes with `ContrastAnalyzer`, verifying that accessible pairings pass WCAG 2.1 AA (4.5:1 / 3:1) thresholds and that inaccessible combinations trigger actionable warnings or adjustments.

### Tests for User Story 4
- [X] T042 [P] [US4] Unit test for palette accessibility evaluation and warning generation in `packages/design-strategy/tests/accessibility-analyzer.test.ts`

### Implementation for User Story 4
- [X] T043 [US4] Implement `ContrastAnalyzer` evaluating all palette foreground/background pairings against WCAG 2.1 AA/AAA thresholds in `packages/design-strategy/src/accessibility/contrast-analyzer.ts`
- [X] T044 [US4] Implement accessibility report synthesis incorporating typography standards and interactive touch target guidelines in `packages/design-strategy/src/accessibility/accessibility-reporter.ts`

**Checkpoint**: Built-in accessibility verification produces comprehensive, actionable compliance reports.

---

## Phase 7: User Story 5 - Blueprint Inspection, Interactive Review, and Formal Sign-Off (Priority: P5)

**Goal**: Provide an end-to-end orchestration pipeline and a programmatic review service supporting state transitions (`draft` → `in-review` → `changes-requested` → `approved`), token overrides, provenance tracking, and cryptographic signing.

**Independent Test**: Run full orchestrator pipeline producing a `draft` blueprint, pass it to `DesignReviewService` to apply token overrides, transition to `approved`, verify SHA-256 content hash generation, and assert immutability.

### Tests for User Story 5
- [X] T045 [P] [US5] Integration test for `DesignSystemEngine` end-to-end generation in `packages/design-system/tests/design-system-engine.test.ts`
- [X] T046 [P] [US5] Unit test for `DesignReviewService` state transitions, overrides, and approval hashing in `packages/design-system/tests/design-review-service.test.ts`

### Implementation for User Story 5
- [X] T047 [P] [US5] Define standard business archetype presets (Professional Services, Healthcare, B2B SaaS, Luxury Editorial) in `packages/design-system/src/presets/index.ts`
- [X] T048 [US5] Implement `DesignSystemEngine` orchestrating personality derivation, visual direction, design tokens, component guidance, and accessibility validation into a canonical `DesignSystemBlueprint` in `packages/design-system/src/engines/design-system-engine.ts`
- [X] T049 [US5] Implement `DesignReviewService` managing review lifecycle states, token overrides, change tracking, and SHA-256 seal upon approval in `packages/design-system/src/review/design-review-service.ts`
- [X] T050 Export public API of `packages/design-system/src/index.ts`

**Checkpoint**: End-to-end engine and review service complete and operational.

---

## Phase 8: Polish & Cross-Cutting Integration (Testing & Industry Scenarios)

**Purpose**: Execute end-to-end industry scenario validation, golden fixtures, regression tests, and monorepo build verification.

- [X] T051 [P] Create multi-industry golden fixtures (Accounting Firm, Law Firm, Veterinary Clinic, Creative Agency, Enterprise SaaS) in `packages/design-system/tests/fixtures/industry-scenarios.ts`
- [X] T052 Integration tests verifying deterministic generation and 100% WCAG AA contrast compliance across all industry scenarios in `packages/design-system/tests/industry-scenarios.test.ts`
- [X] T053 [P] Verify monorepo build, linting, and full test suite across all design system packages (`npm test --workspaces`)
- [X] T054 Verify quickstart execution flow per `specs/011-design-system-engine-v1/quickstart.md`

---

## Dependencies & Completion Order

```mermaid
graph TD
    Phase1[Phase 1: Setup] --> Phase2[Phase 2: Foundational Schemas & Validators]
    Phase2 --> US1[Phase 3: US1 Brand Personality & Direction]
    US1 --> US2[Phase 4: US2 Design Tokens]
    US2 --> US3[Phase 5: US3 Component Guidance]
    US2 --> US4[Phase 6: US4 Accessibility Standards]
    US3 --> US5[Phase 7: US5 Orchestrator & Review Service]
    US4 --> US5
    US5 --> Polish[Phase 8: Polish & Industry Testing]
```

---

## Parallel Execution Opportunities

- **Phase 1 Setup**: All tsconfig and package manifests can be scaffolded in parallel.
- **Phase 2 Foundational**: Individual token schemas (`color`, `typography`, `spacing`, `radius`, `shadow`) can be written simultaneously by multiple developers.
- **Phase 4 & 5 Token & Guidance**: Spacing and Typography engines can be developed in parallel with Color strategy.
- **Phase 8 Polish**: Test fixture authoring for multiple industries can proceed in parallel.

