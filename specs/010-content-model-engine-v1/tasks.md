---
description: "Task list for Content Model Engine v1 implementation"
---

# Tasks: Content Model Engine v1

**Input**: Design documents from `/specs/010-content-model-engine-v1/`  
**Prerequisites**: [plan.md](./plan.md) (required), [spec.md](./spec.md) (required), [data-model.md](./data-model.md), [contracts/content-model-contracts.md](./contracts/content-model-contracts.md), [research.md](./research.md), [quickstart.md](./quickstart.md)

## Organization & Execution Rules

- **Format**: `- [X] [TaskID] [P?] [Story?] Description with exact file paths`
- **[P]**: Can run in parallel (different files, no conflicting dependencies)
- **[Story]**: User story identifier (`[US1]`, `[US2]`, `[US3]`, `[US4]`, `[US5]`)
- **Key Principle for M1 Foundation**: Establish the technology-independent `ContentModelBlueprint` domain model, canonical field typing, two-tier validation engine, and repository as a first-class specification before synthesizing content models.

---

## Phase 1: Setup (Package Initialization & Workspace Integration)

**Purpose**: Establish `packages/content-blueprint` and `packages/content-model` monorepo structure, TypeScript configurations, and dependency trees.

- [X] T001 Initialize package structure and manifest for `packages/content-blueprint/package.json`
- [X] T002 [P] Initialize TypeScript build configuration for `packages/content-blueprint/tsconfig.json`
- [X] T003 Initialize package structure and manifest for `packages/content-model/package.json` with workspace dependencies on `@sitespec/content-blueprint`, `@sitespec/business-discovery`, and `@sitespec/architecture-blueprint`
- [X] T004 [P] Initialize TypeScript build configuration for `packages/content-model/tsconfig.json`
- [X] T005 [P] Setup test runner configuration and fixtures directory in `packages/content-blueprint/vitest.config.ts` and `packages/content-model/vitest.config.ts`

---

## Phase 2: Foundational (Content Model Blueprint Domain Model & Two-Tier Validation)

**Purpose**: Core domain schemas, canonical field types, validation rules, serialization, and storage repository in `packages/content-blueprint` that MUST be complete before planning engines run.

### Domain Schemas & Field Type System
- [X] T006 [P] Implement Canonical Field Types and validation constraint schemas (`string`, `text`, `rich_text`, `number`, `boolean`, `date`, `datetime`, `email`, `url`, `phone`, `media`, `select`, `multiselect`, `reference`, `taxonomy_reference`, `object`, `array` with constraints `required`, `unique`, `min_length`, `max_length`, `validation`) in `packages/content-blueprint/src/schemas/field-types.schema.ts`
- [X] T007 [P] Implement `ContentField` schema (`key`, `label`, `field_type`, `description`, `is_required`, `is_unique`, `default_value`, `options`, `nested_fields`) in `packages/content-blueprint/src/schemas/field.schema.ts`
- [X] T008 [P] Implement `ContentEntity` schema (`name`, `display_name`, `plural_name`, `description`, `is_reusable`, `primary_field`, `fields`, `derived_from`) in `packages/content-blueprint/src/schemas/entity.schema.ts`
- [X] T009 [P] Implement `ContentRelationship` schema (`relationship_id`, `name`, `source_entity`, `source_field`, `target_entity`, `inverse_field`, `cardinality` enum `one_to_one` | `one_to_many` | `many_to_many`, `is_bidirectional`, `on_delete` enum `restrict` | `cascade` | `set_null`) in `packages/content-blueprint/src/schemas/relationship.schema.ts`
- [X] T010 [P] Implement `ContentTaxonomy` schema (`name`, `display_name`, `plural_name`, `taxonomy_type` enum `hierarchical` | `flat`, `associated_entities`, `predefined_terms`, `allow_user_terms`) in `packages/content-blueprint/src/schemas/taxonomy.schema.ts`
- [X] T011 [P] Implement `GlobalSettingsDefinition` schema (`company_profile`, `contact_channels`, `social_profiles`, `operating_locations`, `seo_defaults`) in `packages/content-blueprint/src/schemas/global-settings.schema.ts`
- [X] T012 [P] Implement `ReusableContentBlock` schema (`block_id`, `display_name`, `description`, `bound_entity`, `static_fields`, `used_on_pages`) in `packages/content-blueprint/src/schemas/reusable.schema.ts`
- [X] T013 [P] Implement Blueprint Metadata & Status schemas (`status` enum `draft` | `in_review` | `changes_requested` | `approved`, `site_id`, `business_profile_id`, `architecture_blueprint_id`, `engine_version`, `spec_hash`, `review_history`) in `packages/content-blueprint/src/schemas/metadata.schema.ts`
- [X] T014 Implement root `ContentModelBlueprint` schema composing metadata, status, entities, relationships, taxonomies, global settings, reusable content, and review history in `packages/content-blueprint/src/schemas/blueprint.schema.ts`
- [X] T015 [P] Export TypeScript interfaces and type definitions in `packages/content-blueprint/src/types/index.ts`

### Validation & Integrity Rules
- [X] T016 [P] Implement syntactic validator parsing raw blueprints with Zod and returning structured diagnostics in `packages/content-blueprint/src/validation/syntactic-validator.ts`
- [X] T017 [P] Implement semantic referential integrity validator (verifying relationship target entities exist, inverse fields match, and foreign keys resolve) in `packages/content-blueprint/src/validation/rules/referential-integrity.ts`
- [X] T018 [P] Implement taxonomy association and unique naming validator (checking taxonomy associated entities exist, entity names and field keys are unique and follow valid identifier rules) in `packages/content-blueprint/src/validation/rules/naming-rules.ts`
- [X] T019 [P] Implement technology leakage linting validator (asserting zero occurrences of `post_type`, `wp_`, `acf`, `field_`, `group_`, `graphql`, `astro`, `react`) in `packages/content-blueprint/src/validation/rules/leakage-rules.ts`
- [X] T020 Implement composite `ContentBlueprintValidator` combining syntactic and semantic rules into unified `ValidationResult` in `packages/content-blueprint/src/validation/index.ts`
- [X] T021 [P] Unit tests for schema validation and error reporting in `packages/content-blueprint/tests/schema.test.ts`
- [X] T022 [P] Unit tests for semantic referential integrity and leakage rules in `packages/content-blueprint/tests/semantic-validation.test.ts`
- [X] T023 Export public API of `packages/content-blueprint/src/index.ts`

**Checkpoint**: Canonical Content Model Blueprint schemas and two-tier validators complete. User stories can now proceed.

---

## Phase 3: User Story 1 - Canonical Content Entity & Field Structure Derivation (Priority: P1) 🎯 MVP

**Goal**: Transform Business Profile offerings and Architecture Blueprint page/section requirements into structured domain content entities with typed fields.

**Independent Test**: Supply `BusinessProfile` and `ArchitectureBlueprint` fixtures to `EntityPlanner` and `FieldPlanner`, asserting that generated entities (`Service`, `TeamMember`, `Testimonial`, `CaseStudy`, etc.) and their fields match page section requirements and validate against `ContentModelBlueprint` schema.

### Tests for User Story 1
- [X] T024 [P] [US1] Unit test for entity extraction from page archetypes and section intents in `packages/content-model/tests/entity-planner.test.ts`
- [X] T025 [P] [US1] Unit test for typed field generation and validation constraints in `packages/content-model/tests/field-planner.test.ts`
- [X] T026 [P] [US1] Integration test for deterministic entity synthesis across archetype fixtures in `packages/content-model/tests/archetypes.test.ts`

### Implementation for User Story 1
- [X] T027 [P] [US1] Define industry entity and field archetype templates (Professional Services, Healthcare, Construction, SaaS) in `packages/content-model/src/archetypes/index.ts`
- [X] T028 [US1] Implement `EntityPlanner` extracting content collections from page roles (`service-detail`, `case-study`, `about`, `blog-post`) and section requirements in `packages/content-model/src/engines/entity-planner.ts`
- [X] T029 [US1] Implement `FieldPlanner` deriving primitive and composite fields (`string`, `text`, `rich_text`, `media`, `number`, `boolean`, `date`, `select`) with validation constraints in `packages/content-model/src/engines/field-planner.ts`
- [X] T030 [US1] Implement entity normalization and identifier sanitization utilities in `packages/content-model/src/utils/entity-normalizer.ts`

**Checkpoint**: Entity and field planning engine functional and verifiable independently.

---

## Phase 4: User Story 2 - Inter-Entity Relationship & Association Planning (Priority: P2)

**Goal**: Analyze connections across user journeys and page requirements to declare explicit, typed associations (`1:1`, `1:N`, `N:M`) between content entities.

**Independent Test**: Run `RelationshipPlanner` on a multi-entity set, asserting that relationships (`Service` ↔ `TeamMember`, `Service` ↔ `Testimonial`, `Location` ↔ `Service`) are generated with correct cardinality, source/target keys, and pass semantic referential integrity checks.

### Tests for User Story 2
- [X] T031 [P] [US2] Unit test for relationship detection and cardinality evaluation in `packages/content-model/tests/relationship-planner.test.ts`
- [X] T032 [P] [US2] Unit test for bidirectional inverse field generation and cascade rules in `packages/content-model/tests/relationship-integrity.test.ts`

### Implementation for User Story 2
- [X] T033 [US2] Implement relationship heuristic rules (detecting attribution, grouping, and multi-service links) in `packages/content-model/src/engines/relationship-heuristics.ts`
- [X] T034 [US2] Implement `RelationshipPlanner` generating `ContentRelationship` entries with cardinality (`one_to_one`, `one_to_many`, `many_to_many`) and inverse lookup keys in `packages/content-model/src/engines/relationship-planner.ts`
- [X] T035 [US2] Implement foreign reference injection, adding corresponding `reference` typed fields into related entities in `packages/content-model/src/engines/relationship-injector.ts`

**Checkpoint**: Relational modeling between entities is fully functional and validated.

---

## Phase 5: User Story 3 - Taxonomy & Classification Model Formulation (Priority: P3)

**Goal**: Formulate hierarchical categories and flat tags mapped to entities based on business categories and content architecture.

**Independent Test**: Supply business profiles with category hierarchies and service lines, asserting that `TaxonomyPlanner` generates structured `ContentTaxonomy` objects with appropriate `hierarchical` or `flat` types, mapped `associated_entities`, and seed terms.

### Tests for User Story 3
- [X] T036 [P] [US3] Unit test for taxonomy planning and entity association in `packages/content-model/tests/taxonomy-planner.test.ts`

### Implementation for User Story 3
- [X] T037 [US3] Implement category and tag taxonomy derivation rules from business offerings and industry classification in `packages/content-model/src/engines/taxonomy-heuristics.ts`
- [X] T038 [US3] Implement `TaxonomyPlanner` generating `ContentTaxonomy` definitions with seed terms and entity bindings in `packages/content-model/src/engines/taxonomy-planner.ts`
- [X] T039 [US3] Implement taxonomy reference field injection on associated entities in `packages/content-model/src/engines/taxonomy-injector.ts`

**Checkpoint**: Taxonomy planning is fully functional and connected to entities.

---

## Phase 6: User Story 4 - Global Settings, Shared Data & Content Reuse Specification (Priority: P4)

**Goal**: Synthesize sitewide singleton settings and identify reusable content blocks across pages.

**Independent Test**: Verify that `GlobalSettingsPlanner` populates company, contact, location, social, and SEO defaults, and `ContentReusePlanner` identifies recurring section intents across the `ArchitectureBlueprint` pages.

### Tests for User Story 4
- [X] T040 [P] [US4] Unit test for global settings synthesis in `packages/content-model/tests/global-settings-planner.test.ts`
- [X] T041 [P] [US4] Unit test for recurring section detection and reusable content block generation in `packages/content-model/tests/reuse-planner.test.ts`

### Implementation for User Story 4
- [X] T042 [P] [US4] Implement `GlobalSettingsPlanner` extracting sitewide parameters (branding, contacts, locations, social links, SEO fallback) in `packages/content-model/src/engines/global-settings-planner.ts`
- [X] T043 [US4] Implement `ContentReusePlanner` analyzing recurring page section intents (e.g. shared FAQ, testimonial carousels, CTA strips) and emitting `ReusableContentBlock` definitions in `packages/content-model/src/engines/reuse-planner.ts`

**Checkpoint**: Sitewide settings and cross-page reuse models are fully specified.

---

## Phase 7: User Story 5 - Blueprint Inspection, Interactive Review, and Formal Sign-Off (Priority: P5)

**Goal**: Provide an interactive review service allowing inspection, mutations (adding/editing entities, fields, relationships), and formal sign-off (`draft` → `in_review` → `approved`) with cryptographic hashing.

**Independent Test**: Submit a generated blueprint through `ReviewService`, perform entity and field edits, verify re-validation, and execute approval asserting transition to `approved` and computation of `spec_hash`.

### Tests for User Story 5
- [X] T044 [P] [US5] Unit test for review state machine transitions (`draft` → `in_review` → `changes_requested` → `approved`) in `packages/content-model/tests/review-service.test.ts`
- [X] T045 [P] [US5] Unit test for entity, field, and relationship mutations with validation rollbacks in `packages/content-model/tests/mutations.test.ts`

### Implementation for User Story 5
- [X] T046 [US5] Implement `ReviewService` managing status transitions, mutation commands (`mutateEntities`, `mutateFields`, `mutateRelationships`), and review history auditing in `packages/content-model/src/review/review-service.ts`
- [X] T047 [US5] Implement cryptographic spec hashing utility (`SHA-256`) for immutable approved snapshots in `packages/content-model/src/utils/spec-hasher.ts`

**Checkpoint**: Complete human-in-the-loop review, editing, and approval workflow operational.

---

## Phase 8: Pipeline Orchestration & End-to-End Integration

**Purpose**: Assemble all planning sub-engines into the master `ContentModelEngine` orchestrator and verify against end-to-end industry fixtures.

- [X] T048 Implement `ContentModelEngine` orchestrating `EntityPlanner`, `FieldPlanner`, `RelationshipPlanner`, `TaxonomyPlanner`, `GlobalSettingsPlanner`, `ContentReusePlanner`, and validation in `packages/content-model/src/engines/content-model-engine.ts`
- [X] T049 [P] Create realistic industry test fixtures (Professional Services, Healthcare Clinic, Construction, SaaS) in `packages/content-model/tests/fixtures/`
- [X] T050 Implement end-to-end integration tests verifying complete pipeline execution from `BusinessProfile` + `ArchitectureBlueprint` to validated `ContentModelBlueprint` in `packages/content-model/tests/end-to-end.test.ts`
- [X] T051 Export public API for `packages/content-model/src/index.ts`

---

## Phase 9: Polish & Cross-Cutting Concerns

**Purpose**: Final verification, negative linting, and documentation.

- [X] T052 [P] Run negative technology leakage tests across all fixtures and emitted blueprints in `packages/content-blueprint/tests/leakage.test.ts`
- [X] T053 [P] Verify quickstart validation scenarios from [quickstart.md](./quickstart.md)
- [X] T054 [P] Document package READMEs in `packages/content-blueprint/README.md` and `packages/content-model/README.md`

---

## Dependencies & Execution Order

### Phase Dependencies
- **Phase 1 (Setup)**: Can start immediately.
- **Phase 2 (Foundational)**: Depends on Phase 1; BLOCKS all user stories.
- **Phase 3 (US1 - Entities & Fields)**: Depends on Phase 2; serves as core MVP.
- **Phase 4 (US2 - Relationships)**: Depends on Phase 3 (needs planned entities).
- **Phase 5 (US3 - Taxonomies)**: Depends on Phase 3 (needs planned entities).
- **Phase 6 (US4 - Global Settings & Reuse)**: Depends on Phase 3.
- **Phase 7 (US5 - Review & Approval)**: Depends on Phase 2 and Phase 3.
- **Phase 8 (Master Orchestrator)**: Integrates Phases 3, 4, 5, 6, 7.
- **Phase 9 (Polish)**: Depends on all implementation phases.

### Parallel Opportunities
- In **Phase 2**, all schema files (T006–T013) and validation rules (T016–T019) can be developed in parallel.
- Once **Phase 3 (US1)** is established, **Phase 4 (US2)**, **Phase 5 (US3)**, and **Phase 6 (US4)** can be developed in parallel as separate planning engines.
- In **Phase 9**, documentation and leakage linting can run in parallel.
