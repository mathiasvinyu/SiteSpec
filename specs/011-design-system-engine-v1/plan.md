# Implementation Plan: Design System Engine v1

**Branch**: `design-system-engine-v1` | **Date**: 2026-10-31 | **Spec**: [spec.md](./spec.md)

**Input**: Feature specification from `specs/011-design-system-engine-v1/spec.md`

## Summary

Design and implement Design System Engine v1 to transform upstream strategic artifacts (`BusinessProfile`, `ArchitectureBlueprint`, and `ContentModelBlueprint`) into a canonical, technology-independent `DesignSystemBlueprint`. The engine synthesizes explicit Brand Personality profiles, Visual Direction guidelines, portable Design Tokens (Color systems, Typography hierarchies, Spacing scales, Radius and Shadow systems), Component Style Intent, and built-in Accessibility Standards (WCAG 2.1 AA/AAA contrast guarantees, minimum font sizes). The system is delivered across three modular packages: `packages/design-blueprint` (canonical data models, Zod schemas, two-tier syntactic and semantic validators), `packages/design-strategy` (brand personality mapping, color harmonization, typography scales, spacing heuristics, and component style strategy), and `packages/design-system` (orchestration pipeline, review/editing state machine, and programmatic approval workflow).

## Technical Context

**Language/Version**: TypeScript 5.4+ / Node.js 20+  
**Primary Dependencies**: `zod` (v3.23+), monorepo workspace dependencies (`packages/business-discovery`, `packages/architecture-blueprint`, `packages/content-blueprint`)  
**Storage**: File-system versioned JSON / YAML documents (`DesignSystemBlueprint`)  
**Testing**: Vitest (`npm test`) with golden fixture scenarios across varied industry business archetypes  
**Target Platform**: Node.js runtime / Next.js platform integration  
**Project Type**: Monorepo packages (Domain model, Strategy engines, Orchestrator & Review service)  
**Performance Goals**: Blueprint generation < 500ms deterministic execution; < 3s across full test suite  
**Constraints**: 100% framework-independent blueprint; zero Astro, React, Tailwind, CSS variables, or WordPress styling leakage; 100% deterministic testability offline  
**Scale/Scope**: Complete token sets (primitive + semantic color palettes, modular typography scales, spacing/radius/elevation scales), guidance across 8+ component families, accessibility validation matrix.

## Constitution Check

*GATE: Passed before Phase 0 research. Re-checked after Phase 1 design.*

- [x] **I. The Specification Is The Product**: `DesignSystemBlueprint` is a formal, self-contained specification representing visual identity and design language prior to code emission.
- [x] **II. Specification First**: Canonical schema defined in `data-model.md` and `packages/design-blueprint` before generator or UI implementations.
- [x] **III. Single Source Of Truth**: The blueprint is the sole canonical source of design decisions; CSS variables and Tailwind presets are future derived outputs.
- [x] **IV. Framework-Agnostic Design**: Zero imports or constructs of Astro, Next.js, React, or UI framework code.
- [x] **V. CMS-Agnostic Design**: Design decisions do not reference WordPress themes, block styles, or CMS templates.
- [x] **VI. Deterministic Generation Over AI Code Generation**: The engine uses deterministic design token scales, algorithmic color harmonization, and industry heuristics with schema-constrained AI augmentation.
- [x] **VII. Human Review Before Generation**: Explicit human review, editing, and approval workflow is a required first-class stage (`draft` → `in-review` → `changes-requested` → `approved`).
- [x] **XI. Separation Of Concerns**: Strict package boundaries between blueprint schema (`packages/design-blueprint`), strategy heuristics (`packages/design-strategy`), and orchestration/review (`packages/design-system`).
- [x] **XV. Explicit Specifications Over Implicit Behaviour**: Explicit color tokens, modular scales, contrast matrices, and component intent without hidden defaults.

## Project Structure

### Documentation (this feature)

```text
specs/011-design-system-engine-v1/
├── spec.md                   # Feature specification
├── plan.md                   # Implementation plan
├── research.md               # Phase 0: Research & architectural decisions
├── data-model.md             # Phase 1: Canonical blueprint data model
├── quickstart.md             # Phase 1: Verification and execution scenarios
├── checklists/
│   └── requirements.md       # Quality checklist
└── contracts/
    └── design-system-contracts.md # Phase 1: Engine & service interfaces
```

### Source Code (repository root)

```text
packages/
├── design-blueprint/                 # Canonical schemas & validation
│   ├── src/
│   │   ├── schemas/
│   │   │   ├── blueprint.schema.ts   # Root DesignSystemBlueprint Zod schema
│   │   │   ├── personality.schema.ts # Brand personality & voice schema
│   │   │   ├── visual-direction.schema.ts # Visual style & layout density schema
│   │   │   ├── tokens/
│   │   │   │   ├── color.schema.ts   # Primitive & semantic color tokens
│   │   │   │   ├── typography.schema.ts # Font families, scale, weights, line heights
│   │   │   │   ├── spacing.schema.ts # Spacing scales & container breakpoints
│   │   │   │   ├── radius.schema.ts  # Border radius tiers
│   │   │   │   └── shadow.schema.ts  # Elevation & shadow definitions
│   │   │   ├── component-guidance.schema.ts # Structural style intent for UI components
│   │   │   └── accessibility.schema.ts # Contrast matrix & WCAG compliance report
│   │   ├── types/
│   │   │   └── index.ts              # Inferred TypeScript interfaces
│   │   ├── validation/
│   │   │   ├── syntactic-validator.ts# Zod-based schema parser
│   │   │   ├── semantic-validator.ts # Design consistency & referential integrity
│   │   │   ├── contrast-validator.ts # WCAG 2.1 AA/AAA contrast formula
│   │   │   └── index.ts
│   │   └── index.ts
│   ├── package.json
│   ├── tsconfig.json
│   └── tests/
│       ├── schema.test.ts
│       ├── contrast.test.ts
│       └── semantic-validation.test.ts
│
├── design-strategy/                  # Strategic heuristics & token derivation
│   ├── src/
│   │   ├── personality/
│   │   │   ├── brand-personality-engine.ts # Trait derivation & voice selection
│   │   │   └── archetype-mappings.ts       # Industry & positioning heuristics
│   │   ├── direction/
│   │   │   └── visual-direction-engine.ts  # Style, density & rhythm synthesis
│   │   ├── tokens/
│   │   │   ├── color-strategy-engine.ts    # Palette generation & role assignment
│   │   │   ├── typography-engine.ts        # Modular type scale & font pairing
│   │   │   ├── spacing-engine.ts           # Spacing progression & container scale
│   │   │   └── shape-elevation-engine.ts   # Radius & shadow tier formulation
│   │   ├── guidance/
│   │   │   └── component-guidance-engine.ts# Section-to-token intent mapping
│   │   ├── accessibility/
│   │   │   └── contrast-analyzer.ts        # Color luminance & pairing evaluation
│   │   └── index.ts
│   ├── package.json
│   ├── tsconfig.json
│   └── tests/
│       ├── personality.test.ts
│       ├── color-strategy.test.ts
│       └── typography.test.ts
│
└── design-system/                    # Orchestration & Review Lifecycle
    ├── src/
    │   ├── engines/
    │   │   └── design-system-engine.ts     # Main orchestrator pipeline
    │   ├── review/
    │   │   └── design-review-service.ts    # Review state machine, overrides & sign-off
    │   ├── presets/
    │   │   ├── professional-services.ts
    │   │   ├── healthcare.ts
    │   │   ├── saas-tech.ts
    │   │   ├── luxury-editorial.ts
    │   │   └── index.ts
    │   └── index.ts
    ├── package.json
    ├── tsconfig.json
    └── tests/
        ├── design-system-engine.test.ts
        ├── design-review-service.test.ts
        └── fixtures/
```

## Milestone Delivery Plan

### Milestone 1: Canonical Design Blueprint Model (`packages/design-blueprint`)
- Define all Zod schemas for `DesignSystemBlueprint`: Brand Personality, Visual Direction, Design Tokens (Colors, Typography, Spacing, Radius, Shadow), Component Guidance, and Accessibility Standards.
- Implement syntactic validation and export canonical TypeScript types.
- Ensure strict framework independence (zero Astro, Tailwind, or CSS leakage).

### Milestone 2: Brand Personality & Visual Direction Engines (`packages/design-strategy`)
- Implement `BrandPersonalityEngine` to map industry archetype, target audience, and positioning to vetted personality traits with rationales.
- Implement `VisualDirectionEngine` to determine visual style (Minimalist, Corporate Clean, Editorial, Bold & Modern), layout density, and visual rhythm.

### Milestone 3: Design Token Strategy Engines (`packages/design-strategy`)
- Implement `ColorStrategyEngine` generating primary, secondary, accent, neutral, surface, and semantic alert scales with role bindings.
- Implement `TypographyEngine` establishing font pairings, modular scale (e.g. Major Third 1.25, Perfect Fourth 1.333), weights, and line-heights.
- Implement `SpacingEngine` and `ShapeElevationEngine` defining baseline spacing (4px/8px), container constraints, radius tiers, and shadow elevations.

### Milestone 4: Component Guidance & Accessibility Validation (`packages/design-strategy` & `packages/design-blueprint`)
- Implement `ComponentGuidanceEngine` linking content sections (Hero, Cards, Testimonials, CTAs, Forms, Navigation) to stylistic token bindings and layout intent.
- Implement `ContrastAnalyzer` and `contrast-validator.ts` calculating WCAG 2.1 AA (4.5:1 / 3:1) and AAA compliance across all foreground/background pairings.
- Implement semantic validator ensuring design token references in component guidance resolve properly.

### Milestone 5: Orchestration Pipeline & Review Service (`packages/design-system`)
- Implement `DesignSystemEngine` orchestrating the full pipeline from `BusinessProfile` + `ArchitectureBlueprint` + `ContentModelBlueprint` into a `DesignSystemBlueprintDraft`.
- Implement `DesignReviewService` managing state transitions (`draft` → `in-review` → `changes-requested` → `approved`), token overrides, provenance tracking, and cryptographic fingerprinting.

### Milestone 6: End-to-End Fixtures & Golden Testing
- Create complete industry scenario fixtures (Professional Services Law Firm, Healthcare Dental Clinic, B2B SaaS Platform, Editorial Boutique).
- Verify deterministic generation, round-trip serialization, and compatibility as input for the subsequent SiteSpec Generator.

