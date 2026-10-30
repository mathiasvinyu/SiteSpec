# Implementation Plan: Information Architecture Engine v1

**Branch**: `009-information-architecture-engine-v1` | **Date**: 2026-10-30 | **Spec**: [spec.md](./spec.md)

**Input**: Feature specification from `specs/009-information-architecture-engine-v1/spec.md`

## Summary

Design and implement Information Architecture Engine v1 to transform approved `BusinessProfile` documents into technology-independent `ArchitectureBlueprint` artifacts. The engine models site maps, page hierarchies, navigation menus (primary, footer, utility), user journeys, conversion paths, and page-level section plans across 7 industry archetypes, backed by a human review and approval workflow. Implemented as two dedicated monorepo packages: `packages/architecture-blueprint` (canonical data model, Zod schemas, graph validators, serialization) and `packages/information-architecture` (planning engines, heuristics, review services).

## Technical Context

**Language/Version**: TypeScript 5.4+ / Node.js 20+  
**Primary Dependencies**: `zod` (v3.23+), monorepo workspace dependencies (`packages/business-discovery`)  
**Storage**: File-system versioned JSON / YAML documents (`ArchitectureBlueprint`)  
**Testing**: Vitest (`npm test`) with golden fixtures for 7 industry scenarios  
**Target Platform**: Node.js runtime / Next.js platform integration  
**Project Type**: Monorepo packages (Domain model & Synthesis engine)  
**Performance Goals**: Blueprint generation < 500ms deterministic execution; < 3s in test suite  
**Constraints**: 100% technology-independent blueprint; zero Astro, WordPress, ACF, CSS, or HTML leakage; 100% deterministic testability offline  
**Scale/Scope**: 7 standard industry archetypes, support for site hierarchies up to 50+ pages, complete cognitive navigation guardrails (primary nav $\le 7$ items)

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

- [x] **I. The Specification Is The Product**: `ArchitectureBlueprint` is a formal, self-contained domain specification that acts as the authoritative strategic blueprint before downstream generation.
- [x] **II. Specification First**: Schema defined before any generator or UI implementation.
- [x] **III. Single Source Of Truth**: The blueprint is canonical; code and CMS structures are future derived outputs.
- [x] **IV. Framework-Agnostic Design**: Zero imports or constructs of Astro, Next.js, React, or UI component code.
- [x] **V. CMS-Agnostic Design**: Content intent described functionally; no WordPress post types, ACF fields, or WPGraphQL queries.
- [x] **VI. Deterministic Generation Over AI Code Generation**: The engine uses deterministic rules and industry heuristics as core scaffolding with schema-constrained AI augmentation.
- [x] **VII. Human Review Before Generation**: Explicit human review, editing, and approval workflow is a required first-class stage (`draft` → `in_review` → `approved`).
- [x] **XI. Separation Of Concerns**: Strict package boundaries between blueprint model (`packages/architecture-blueprint`) and planning engine (`packages/information-architecture`).
- [x] **XV. Explicit Specifications Over Implicit Behaviour**: Explicit page routes, menu bindings, journey steps, and section intents without hidden defaults.

## Project Structure

### Documentation (this feature)

```text
specs/009-information-architecture-engine-v1/
├── spec.md                   # Feature specification
├── plan.md                   # Implementation plan
├── research.md               # Research & architectural decisions
├── data-model.md             # Canonical blueprint data model
├── quickstart.md             # Verification and execution scenarios
├── checklists/
│   └── requirements.md       # Quality checklist
└── contracts/
    └── ia-engine-contracts.md # Service interfaces and contracts
```

### Source Code Architecture

```text
packages/
├── architecture-blueprint/
│   ├── package.json
│   ├── tsconfig.json
│   └── src/
│       ├── index.ts
│       ├── schemas/
│       │   ├── blueprint.schema.ts
│       │   ├── page.schema.ts
│       │   ├── navigation.schema.ts
│       │   ├── journey.schema.ts
│       │   ├── conversion.schema.ts
│       │   └── section.schema.ts
│       ├── types/
│       │   └── index.ts
│       ├── validation/
│       │   ├── blueprint-validator.ts
│       │   └── rules/
│       │       ├── referential-integrity.ts
│       │       ├── cognitive-limits.ts
│       │       └── journey-reachability.ts
│       └── serialization/
│           └── blueprint-serializer.ts
└── information-architecture/
    ├── package.json
    ├── tsconfig.json
    └── src/
        ├── index.ts
        ├── engine/
        │   ├── ia-engine.ts
        │   └── context.ts
        ├── planners/
        │   ├── page-planner.ts
        │   ├── navigation-planner.ts
        │   ├── journey-planner.ts
        │   ├── conversion-strategist.ts
        │   └── section-planner.ts
        ├── archetypes/
        │   ├── industry-heuristics.ts
        │   ├── professional-services.ts
        │   ├── medical-clinic.ts
        │   ├── legal-practice.ts
        │   ├── b2b-saas.ts
        │   ├── construction.ts
        │   ├── education.ts
        │   └── ecommerce.ts
        └── review/
            └── blueprint-review-service.ts
```

## Implementation Milestones

### Milestone 1: Canonical Architecture Blueprint Model (`packages/architecture-blueprint`)
- Set up package structure, TypeScript configuration, and exports.
- Implement comprehensive Zod schemas and TypeScript types for `ArchitectureBlueprint`, `PageDefinition`, `NavigationArchitecture`, `UserJourney`, `ConversionStrategy`, and `SectionPlan`.
- Implement serialization, JSON schema generation, and cryptographic hashing utilities.
- Write unit tests covering valid/invalid blueprint schemas.

### Milestone 2: Referential Integrity & Validation Engine
- Implement `BlueprintValidator` with modular rule checkers:
  - Root home page check (`path === '/'`).
  - Route slug uniqueness and parent-child hierarchy cycle detection.
  - Navigation menu target link resolution.
  - Cognitive navigation limit guardrails (max 7 primary items).
  - Persona journey reachability and dead-end path detection.
  - Conversion target resolution.
- Unit tests verifying comprehensive diagnostic error and warning reporting.

### Milestone 3: Page Planning & Industry Archetype Heuristics
- Set up `packages/information-architecture`.
- Implement `PagePlanner` and 7 industry heuristics:
  - Professional Services, Medical/Healthcare, Legal, SaaS, Construction/Trades, Education, Ecommerce.
- Handle business offerings (services/products), single vs. multi-location logic, and trust/proof page allocation.
- Unit tests proving deterministic page tree synthesis from sample `BusinessProfile` inputs.

### Milestone 4: Navigation & Section Planning
- Implement `NavigationPlanner`:
  - Primary navigation with item clustering and CTA button styling.
  - Footer navigation with grouped link columns (Solutions, Company, Legal, Contact).
  - Utility navigation for secondary actions.
- Implement `SectionPlanner`:
  - Standard section plans for each page archetype (Hero, OfferingsGrid, SocialProof, ProcessSteps, FAQ, ConversionBanner).
  - Explicit content intent requirements and CTA bindings.

### Milestone 5: User Journey & Conversion Strategy Mapping
- Implement `ConversionStrategist`:
  - Derives primary and secondary goals from business profile goals and CTAs.
- Implement `UserJourneyPlanner`:
  - Persona-specific paths from entry landing to terminal conversion action.
  - Verification milestones along the path.
- Validate end-to-end journey continuity.

### Milestone 6: Interactive Review, Mutation & Approval Workflow
- Implement `BlueprintReviewService`:
  - Structural mutation operations (`addPage`, `updatePage`, `deletePage`, `reorderNavigation`, `updateSectionPlan`).
  - Human modification flags (`isHumanModified: true`).
  - Approval state transition (`draft` → `in_review` → `approved`) with approval stamp and validation gate check.
- End-to-end integration tests verifying generation, review mutation, and approval workflow.

### Milestone 7: Scenario Verification & Monorepo Integration
- Create 7 industry golden scenario fixtures.
- Implement automated golden regression tests.
- Export unified public APIs and package documentation.

## Phase 1 Review & Constitution Re-Check

- Blueprint model is fully technology-independent (No Astro/WordPress/ACF dependencies).
- Strict separation between data model (`packages/architecture-blueprint`) and engine (`packages/information-architecture`).
- Human review is a mandatory gateway prior to downstream generation.
- Ready to proceed to task breakdown (`/speckit-tasks`).
