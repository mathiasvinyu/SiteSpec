---
description: "Task list for Information Architecture Engine v1 implementation"
---

# Tasks: Information Architecture Engine v1

**Input**: Design documents from `/specs/009-information-architecture-engine-v1/`
**Prerequisites**: [plan.md](./plan.md) (required), [spec.md](./spec.md) (required), [data-model.md](./data-model.md), [contracts/ia-engine-contracts.md](./contracts/ia-engine-contracts.md), [research.md](./research.md), [quickstart.md](./quickstart.md)

## Organization & Execution Rules

- **Format**: `- [X] [TaskID] [P?] [Story?] Description with exact file paths`
- **[P]**: Can run in parallel (different files, no conflicting dependencies)
- **[Story]**: User story identifier (`[US1]`, `[US2]`, `[US3]`, `[US4]`, `[US5]`)
- **Key Principle for M1 Foundation**: Establish the technology-independent `ArchitectureBlueprint` domain model, validation engine, and repository as a first-class artifact before generating architecture from AI.

---

## Phase 1: Setup (Package Initialization & Workspace Integration)

**Purpose**: Establish `packages/architecture-blueprint` and `packages/information-architecture` monorepo structure, TypeScript configurations, and dependency trees.

- [X] T001 Initialize package structure and manifest for `packages/architecture-blueprint/package.json`
- [X] T002 [P] Initialize TypeScript build configuration for `packages/architecture-blueprint/tsconfig.json`
- [X] T003 Initialize package structure and manifest for `packages/information-architecture/package.json` with workspace dependency on `@sitespec/architecture-blueprint` and `@sitespec/business-discovery`
- [X] T004 [P] Initialize TypeScript build configuration for `packages/information-architecture/tsconfig.json`
- [X] T005 [P] Setup test runner configuration and test fixtures directory in `packages/architecture-blueprint/vitest.config.ts` and `packages/information-architecture/vitest.config.ts`

---

## Phase 2: Foundational (Architecture Blueprint Domain Model & Repository)

**Purpose**: Core domain schemas, validation rules, serialization, and storage repository in `packages/architecture-blueprint` that MUST be complete before page and synthesis engines run.

### Domain Schemas & Types
- [X] T006 [P] Implement Blueprint Metadata & Status schemas (`draft`, `in_review`, `approved`) with versioning and audit info in `packages/architecture-blueprint/src/schemas/metadata.schema.ts`
- [X] T007 [P] Implement Page Archetypes and Page Definition schemas (`id`, `title`, `slug`, `path`, `archetype`, `parentPageId`, `descriptionIntent`, `targetPersonaIds`, `isHumanModified`) in `packages/architecture-blueprint/src/schemas/page.schema.ts`
- [X] T008 [P] Implement Section Plan & Content Intent schemas (`id`, `archetype`, `titleIntent`, `functionalPurpose`, `contentRequirements`, `ctaBinding`) in `packages/architecture-blueprint/src/schemas/section.schema.ts`
- [X] T009 [P] Implement Navigation Architecture schemas (`primary`, `footer`, `utility`, `mobile`, hierarchical `items` with style and targets) in `packages/architecture-blueprint/src/schemas/navigation.schema.ts`
- [X] T010 [P] Implement User Journey & Journey Step schemas (`id`, `title`, `targetPersonaId`, `entryPageId`, `steps`, `validationMilestones`, `terminalConversionAction`) in `packages/architecture-blueprint/src/schemas/journey.schema.ts`
- [X] T011 [P] Implement Conversion Strategy & Goal schemas (`primaryGoal`, `secondaryGoals`, `leadCaptureFormIntent`) in `packages/architecture-blueprint/src/schemas/conversion.schema.ts`
- [X] T012 Implement root `ArchitectureBlueprint` schema composing metadata, site info, pages, navigation, journeys, and conversion in `packages/architecture-blueprint/src/schemas/blueprint.schema.ts`
- [X] T013 [P] Export TypeScript interfaces and type definitions in `packages/architecture-blueprint/src/types/index.ts`

### Validation & Graph Invariant Rules
- [X] T014 [P] Implement referential integrity validator (verifying all menu targets, journey steps, parent page references resolve to valid pages) in `packages/architecture-blueprint/src/validation/rules/referential-integrity.ts`
- [X] T015 [P] Implement root home page, unique slug, and hierarchical cycle detection validator in `packages/architecture-blueprint/src/validation/rules/hierarchy-rules.ts`
- [X] T016 [P] Implement cognitive navigation limits validator (max 7 primary navigation items, footer groupings) in `packages/architecture-blueprint/src/validation/rules/cognitive-limits.ts`
- [X] T017 [P] Implement user journey reachability and dead-end detection validator in `packages/architecture-blueprint/src/validation/rules/journey-reachability.ts`
- [X] T018 Implement composite `BlueprintValidator` returning structured `ValidationReport` with path-addressed diagnostics in `packages/architecture-blueprint/src/validation/blueprint-validator.ts`

### Serialization & Repository
- [X] T019 Implement JSON/YAML serialization and SHA-256 integrity hash generator in `packages/architecture-blueprint/src/serialization/blueprint-serializer.ts`
- [X] T020 Implement file-based `BlueprintRepository` (save, load, update, delete, version snapshots) in `packages/architecture-blueprint/src/repository/blueprint-repository.ts`
- [X] T021 Export public package API for `packages/architecture-blueprint/src/index.ts`

### Foundational Tests
- [X] T022 [P] Unit tests for blueprint schemas, type compilation, and serialization in `packages/architecture-blueprint/tests/schemas.test.ts`
- [X] T023 [P] Unit tests for blueprint validator rules (missing pages, broken references, cycle detection, cognitive limit violations) in `packages/architecture-blueprint/tests/validation.test.ts`
- [X] T024 [P] Unit tests for `BlueprintRepository` persistence, loading, and version snapshots in `packages/architecture-blueprint/tests/repository.test.ts`

---

## Phase 3: User Story 1 - Deterministic & Contextual Page & Sitemap Synthesis (Priority: P1) 🎯 MVP

**Goal**: Transform an approved `BusinessProfile` into an industry-appropriate sitemap and page hierarchy with URL paths and parent-child relations.

### Tests for User Story 1
- [X] T025 [P] [US1] Unit test for industry archetype mapping and service-to-page resolution in `packages/information-architecture/tests/page-planner.test.ts`
- [X] T026 [P] [US1] Integration test verifying deterministic page tree synthesis across 7 industries in `packages/information-architecture/tests/integration-pages.test.ts`

### Implementation for User Story 1
- [X] T027 [P] [US1] Implement industry heuristic presets (Professional Services, Medical Clinic, Legal Practice, B2B SaaS, Construction/Trades, Education, Ecommerce) in `packages/information-architecture/src/archetypes/industry-heuristics.ts`
- [X] T028 [US1] Implement page purpose framework (`awareness`, `consideration`, `decision`, `support`, `trust_building`, `conversion`) in `packages/information-architecture/src/planners/page-purpose.ts`
- [X] T029 [US1] Implement core `PagePlanner` deriving required, optional, offering, and location pages from `BusinessProfile` in `packages/information-architecture/src/planners/page-planner.ts`
- [X] T030 [US1] Implement SEO-friendly slug generation and depth limiter (max 3 levels) in `packages/information-architecture/src/planners/route-generator.ts`

---

## Phase 4: User Story 2 - Navigation Architecture & Menu Hierarchy Formulation (Priority: P2)

**Goal**: Formulate balanced, intuitive navigation menus (Primary, Footer, Utility/Mobile) with cognitive load guardrails ($\le 7$ primary items) and logical footer clustering.

### Tests for User Story 2
- [X] T031 [P] [US2] Unit test for navigation menu item ordering and cognitive limit adherence in `packages/information-architecture/tests/navigation-planner.test.ts`
- [X] T032 [P] [US2] Integration test for footer column grouping and dropdown hierarchy generation in `packages/information-architecture/tests/integration-navigation.test.ts`

### Implementation for User Story 2
- [X] T033 [US2] Implement `NavigationPlanner` generating `primary`, `footer`, `utility`, and `mobile` menus in `packages/information-architecture/src/planners/navigation-planner.ts`
- [X] T034 [US2] Implement navigation link clustering logic (Solutions, Company, Legal, Contact) in `packages/information-architecture/src/planners/navigation-clustering.ts`
- [X] T035 [US2] Integrate navigation validation into `BlueprintValidator` to ensure all menu links resolve to active pages in `packages/architecture-blueprint/src/validation/rules/navigation-rules.ts`

---

## Phase 5: User Story 3 - User Journey & Conversion Path Mapping (Priority: P3)

**Goal**: Connect personas from the `BusinessProfile` through entry points, decision/proof milestones, and terminal conversion actions.

### Tests for User Story 3
- [X] T036 [P] [US3] Unit test for persona-to-journey path synthesis and CTA goal alignment in `packages/information-architecture/tests/journey-planner.test.ts`
- [X] T037 [P] [US3] Integration test asserting zero dead-end journey steps across benchmark scenarios in `packages/information-architecture/tests/integration-journeys.test.ts`

### Implementation for User Story 3
- [X] T038 [P] [US3] Implement `ConversionStrategist` mapping business profile goals and CTAs to site-wide conversion goals in `packages/information-architecture/src/planners/conversion-strategist.ts`
- [X] T039 [US3] Implement `UserJourneyPlanner` generating persona journeys (Awareness → Consideration → Decision → Conversion) in `packages/information-architecture/src/planners/journey-planner.ts`
- [X] T040 [US3] Implement journey continuity validator in `packages/architecture-blueprint/src/validation/rules/journey-continuity.ts`

---

## Phase 6: User Story 4 - Page-Level Section Planning & Content Intent Specification (Priority: P4)

**Goal**: Specify structured section requirements and content intents for every page archetype without generating final copy or visual design components.

### Tests for User Story 4
- [X] T041 [P] [US4] Unit test for section sequence generation across all 17 page archetypes in `packages/information-architecture/tests/section-planner.test.ts`
- [X] T042 [P] [US4] Content intent constraint test asserting zero framework (Astro/React) or CMS (WordPress/ACF) syntax leaks in `packages/information-architecture/tests/section-intent.test.ts`

### Implementation for User Story 4
- [X] T043 [US4] Implement archetype-specific section blueprints (Hero, ValueProp, OfferingsGrid, SocialProof, Process, FAQ, ConversionBanner) in `packages/information-architecture/src/archetypes/section-archetypes.ts`
- [X] T044 [US4] Implement `SectionPlanner` composing section intents and CTA bindings for each page in `packages/information-architecture/src/planners/section-planner.ts`
- [X] T045 [US4] Wire `SectionPlanner` into the composite `InformationArchitectureEngine` pipeline in `packages/information-architecture/src/engine/ia-engine.ts`

---

## Phase 7: User Story 5 - Blueprint Inspection, Interactive Human Review, and Approval (Priority: P5)

**Goal**: Provide an interactive review and mutation service enabling human architects to inspect, edit, and approve the generated `ArchitectureBlueprint`.

### Tests for User Story 5
- [X] T046 [P] [US5] Unit test for review mutation actions (`addPage`, `updateNavigationItem`, etc.) and immutability checks in `packages/information-architecture/tests/review-service.test.ts`
- [X] T047 [P] [US5] Approval gate test verifying that a blueprint with validation errors cannot be approved in `packages/information-architecture/tests/approval-gate.test.ts`

### Implementation for User Story 5
- [X] T048 [US5] Implement `BlueprintReviewService` with mutation handlers in `packages/information-architecture/src/review/blueprint-review-service.ts`
- [X] T049 [US5] Implement approval workflow stamping `BlueprintApproval` metadata and sealing status to `approved` in `packages/information-architecture/src/review/approval-workflow.ts`
- [X] T050 [US5] Export public API for `packages/information-architecture/src/index.ts`

---

## Phase 8: Polish, Golden Scenario Benchmarks & Cross-Cutting Verification

**Purpose**: Golden blueprint test suite across 4 primary industry domains and documentation verification.

- [X] T051 [P] Create golden test fixture for Accounting Firm in `packages/architecture-blueprint/fixtures/accounting-firm.blueprint.json`
- [X] T052 [P] Create golden test fixture for Law Firm in `packages/architecture-blueprint/fixtures/law-firm.blueprint.json`
- [X] T053 [P] Create golden test fixture for Veterinary Clinic in `packages/architecture-blueprint/fixtures/veterinary-clinic.blueprint.json`
- [X] T054 [P] Create golden test fixture for Digital Agency in `packages/architecture-blueprint/fixtures/digital-agency.blueprint.json`
- [X] T055 Implement automated golden benchmark test suite (Load → Validate → Save → Reload) in `packages/architecture-blueprint/tests/golden-blueprints.test.ts`
- [X] T056 [P] Create visual blueprint review exporter/formatter (Markdown/ASCII sitemap & journey tree) in `packages/information-architecture/src/review/blueprint-visualizer.ts`
- [X] T057 Run full quickstart validation scenarios from `specs/009-information-architecture-engine-v1/quickstart.md`
- [X] T058 Update root monorepo documentation and package exports in `README.md`
