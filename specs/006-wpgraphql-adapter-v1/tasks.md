---
description: "Task list for WPGraphQL Adapter v1 implementation"
---

# Tasks: WPGraphQL Adapter v1

**Input**: Design documents from `/specs/006-wpgraphql-adapter-v1/`
- Spec: [spec.md](spec.md)
- Plan: [plan.md](plan.md)
- Research: [research.md](research.md)
- Data Model: [data-model.md](data-model.md)
- Contracts: [contracts/public-api.md](contracts/public-api.md)
- Quickstart: [quickstart.md](quickstart.md)

**Tests**: Included as unit, validation, and golden snapshot tests using Vitest as specified in the test strategy.

**Organization**: Tasks are grouped by user story (US1 through US6) in strict priority order to enable independent implementation, testing, and delivery.

## Format: `- [ ] [TaskID] [P?] [Story?] Description with file path`

- **[P]**: Can run in parallel (different files, no dependencies)
- **[Story]**: Maps task to spec user story (e.g., [US1], [US2], [US3]...)
- All tasks reference explicit file paths.

---

## Phase 1: Setup (Package & Workspace Initialization)

**Purpose**: Establish `packages/wpgraphql-adapter` workspace package structure, build setup, dependencies, and configuration.

- [x] T001 Initialize package structure at `packages/wpgraphql-adapter/package.json` with workspace name `@sitespec/wpgraphql-adapter` and dependencies (`@sitespec/core`, `zod`, `vitest`).
- [x] T002 [P] Create TypeScript configuration at `packages/wpgraphql-adapter/tsconfig.json` extending root monorepo config with NodeNext module resolution.
- [x] T003 [P] Configure Vitest test runner at `packages/wpgraphql-adapter/vitest.config.ts`.

---

## Phase 2: Foundational (Core Types, Utilities & Blocking Prerequisites)

**Purpose**: Foundational interfaces, naming utilities, validation dictionaries, and provenance tools that all user stories depend on.

- [x] T004 [P] Define GraphQL-IR data model interfaces in `packages/wpgraphql-adapter/src/types/ir.ts` matching `data-model.md` (`GraphQLSchemaModel`, `GraphQLEntityExposure`, `GraphQLTaxonomyExposure`, `GraphQLFieldGroupExposure`, `GraphQLRelationshipExposure`, `GraphQLSettingsExposure`, `GraphQLSymbolMapping`).
- [x] T005 [P] Define adapter options, artifact bundle, and file types in `packages/wpgraphql-adapter/src/types/options.ts` and `packages/wpgraphql-adapter/src/types/bundle.ts` matching `contracts/public-api.md`.
- [x] T006 [P] Implement deterministic string and naming helpers in `packages/wpgraphql-adapter/src/utils/naming.ts` (PascalCase for types, camelCase for fields/queries, irregular pluralization handling).
- [x] T007 [P] Implement provenance header generator and SHA-256 content hasher in `packages/wpgraphql-adapter/src/utils/provenance.ts`.
- [x] T008 [P] Implement reserved keywords dictionary and collision detection in `packages/wpgraphql-adapter/src/validators/reserved-words.ts` (GraphQL built-ins: `Query`, `Mutation`, `Subscription`, `Node`, `PageInfo`, `ID`; WPGraphQL core types: `User`, `Post`, `Page`, `MediaItem`, `ContentNode`).
- [x] T009 Implement base validator runner and error reporting in `packages/wpgraphql-adapter/src/validators/index.ts`.

**Checkpoint**: Foundational layer complete. User story implementation can now proceed.

---

## Phase 3: User Story 1 - Deterministic Entity & CPT Schema Exposure (Priority: P1) 🎯 MVP

**Goal**: Transform SiteSpec entities into WPGraphQL post type exposure arguments (`show_in_graphql: true`, `graphql_single_name`, `graphql_plural_name`), root queries, and hierarchical connection settings.

**Independent Test**: Provide a SiteSpec with multiple entities (`Service`, `Testimonial`, `TeamMember`), compile to WPGraphQL configuration, and assert that emitted PHP hooks set `show_in_graphql`, PascalCase single names, camelCase plural queries, and manifest symbols.

### Tests for User Story 1
- [x] T010 [P] [US1] Create unit tests for entity-to-CPT GraphQL exposure in `packages/wpgraphql-adapter/tests/normalizer-entities.test.ts`.
- [x] T011 [P] [US1] Create unit tests for PHP CPT exposure registration rendering in `packages/wpgraphql-adapter/tests/render-cpt.test.ts`.

### Implementation for User Story 1
- [x] T012 [P] [US1] Implement entity exposure normalizer in `packages/wpgraphql-adapter/src/normalizer/entities.ts` translating SiteSpec entities into `GraphQLEntityExposure[]`.
- [x] T013 [P] [US1] Implement PHP renderer for CPT exposure arguments in `packages/wpgraphql-adapter/src/renderers/php/post-types.ts` generating `register_post_type_args` filter hooks.
- [x] T014 [US1] Implement orchestrating schema hooks renderer in `packages/wpgraphql-adapter/src/renderers/php/schema-hooks.ts` compiling main `inc/wpgraphql-schema.php`.
- [x] T015 [US1] Implement manifest JSON renderer in `packages/wpgraphql-adapter/src/renderers/manifest/manifest.ts` emitting `manifest.json`.
- [x] T016 [US1] Wire public API exports and pipeline in `packages/wpgraphql-adapter/src/index.ts` supporting CPT schema exposure.

**Checkpoint**: User Story 1 is functional and verifiable as standalone MVP.

---

## Phase 4: User Story 2 - Taxonomy Exposure & Type Connection (Priority: P2)

**Goal**: Expose standard and custom SiteSpec taxonomies to WPGraphQL with single and plural names and bidirectional connections to post types.

**Independent Test**: Provide SiteSpec taxonomies (built-in categories/tags and custom taxonomies), compile with adapter, and assert that `register_taxonomy_args` filters and connection types are generated.

### Tests for User Story 2
- [x] T017 [P] [US2] Create unit tests for taxonomy GraphQL exposure in `packages/wpgraphql-adapter/tests/normalizer-taxonomies.test.ts`.
- [x] T018 [P] [US2] Create unit tests for taxonomy PHP hook rendering in `packages/wpgraphql-adapter/tests/render-taxonomies.test.ts`.

### Implementation for User Story 2
- [x] T019 [P] [US2] Implement taxonomy normalizer in `packages/wpgraphql-adapter/src/normalizer/taxonomies.ts` translating SiteSpec taxonomies into `GraphQLTaxonomyExposure[]`.
- [x] T020 [P] [US2] Implement PHP renderer for taxonomy exposure arguments in `packages/wpgraphql-adapter/src/renderers/php/taxonomies.ts` generating `register_taxonomy_args` filter hooks.
- [x] T021 [US2] Integrate taxonomy exposure into `packages/wpgraphql-adapter/src/renderers/php/schema-hooks.ts` and update `manifest.json` symbols.

**Checkpoint**: User Stories 1 and 2 work together independently.

---

## Phase 5: User Story 3 - ACF Field Exposure Mapping (Priority: P3)

**Goal**: Expose ACF field groups and fields (scalars, media, dates, selections, repeaters, groups) to the GraphQL schema on their respective types.

**Independent Test**: Supply entities with scalar fields, media fields (`Image`, `Gallery`), `select` choices, `group`, and `repeater` sub-fields; assert that typed GraphQL fields and sub-object types are generated without leaking runtime query concerns.

### Tests for User Story 3
- [x] T022 [P] [US3] Create unit tests for field group and scalar/compound type normalizer in `packages/wpgraphql-adapter/tests/normalizer-fields.test.ts`.
- [x] T023 [P] [US3] Create unit tests for ACF field group GraphQL PHP hook rendering in `packages/wpgraphql-adapter/tests/render-fields.test.ts`.

### Implementation for User Story 3
- [x] T024 [P] [US3] Implement field normalizer in `packages/wpgraphql-adapter/src/normalizer/fields.ts` mapping 15 SiteSpec field types to GraphQL scalar/list/object types in `GraphQLFieldGroupExposure[]`.
- [x] T025 [P] [US3] Implement PHP field registration renderer in `packages/wpgraphql-adapter/src/renderers/php/fields.ts` generating `register_graphql_field` and `register_graphql_object_type` for nested repeater/group records.
- [x] T026 [US3] Integrate field exposure into `packages/wpgraphql-adapter/src/renderers/php/schema-hooks.ts` and `manifest.json`.

**Checkpoint**: Custom fields and compound sub-structures are queryable in WPGraphQL schema.

---

## Phase 6: User Story 4 - Cross-Entity Relationship Exposure (Priority: P4)

**Goal**: Expose 1:1, 1:N, and M:N inter-entity relationships as typed GraphQL fields and connection resolvers.

**Independent Test**: Define cross-entity references (e.g., `Service -> testimonials` and `TeamMember -> service`), run the adapter, and verify that GraphQL relationship resolvers load related post IDs and return target GraphQL types.

### Tests for User Story 4
- [x] T027 [P] [US4] Create unit tests for relationship exposure normalization in `packages/wpgraphql-adapter/tests/normalizer-relationships.test.ts`.
- [x] T028 [P] [US4] Create unit tests for relationship field resolver PHP rendering in `packages/wpgraphql-adapter/tests/render-relationships.test.ts`.

### Implementation for User Story 4
- [x] T029 [P] [US4] Implement relationship normalizer in `packages/wpgraphql-adapter/src/normalizer/relationships.ts` converting SiteSpec entity references into `GraphQLRelationshipExposure[]`.
- [x] T030 [P] [US4] Implement PHP relationship resolver renderer in `packages/wpgraphql-adapter/src/renderers/php/relationships.ts` generating `register_graphql_field` with ID-to-post resolvers for single and list connections.
- [x] T031 [US4] Integrate relationship exposure into `packages/wpgraphql-adapter/src/renderers/php/schema-hooks.ts` and `manifest.json`.

**Checkpoint**: Inter-entity relationships are exposed as typed fields and connections in the schema.

---

## Phase 7: User Story 5 - Global Settings & Site Identity Exposure (Priority: P5)

**Goal**: Expose SiteSpec global settings (company info, contact details, locations, social links) as a dedicated `SiteSettings` GraphQL type and root query field.

**Independent Test**: Define global settings in SiteSpec, run adapter, and verify that `register_graphql_object_type('SiteSettings', ...)` and `register_graphql_field('RootQuery', 'siteSettings', ...)` are rendered with resolvers fetching from WordPress options.

### Tests for User Story 5
- [x] T032 [P] [US5] Create unit tests for settings normalizer in `packages/wpgraphql-adapter/tests/normalizer-settings.test.ts`.
- [x] T033 [P] [US5] Create unit tests for settings PHP resolver rendering in `packages/wpgraphql-adapter/tests/render-settings.test.ts`.

### Implementation for User Story 5
- [x] T034 [P] [US5] Implement settings normalizer in `packages/wpgraphql-adapter/src/normalizer/settings.ts` converting SiteSpec global settings into `GraphQLSettingsExposure`.
- [x] T035 [P] [US5] Implement PHP settings renderer in `packages/wpgraphql-adapter/src/renderers/php/settings.ts` registering `SiteSettings` type and `siteSettings` root query resolver.
- [x] T036 [US5] Integrate global settings exposure into `packages/wpgraphql-adapter/src/renderers/php/schema-hooks.ts` and `manifest.json`.

**Checkpoint**: Global settings are available via the root GraphQL query.

---

## Phase 8: User Story 6 - Anti-Tampering, Collision Handling & Deterministic Regeneration (Priority: P6)

**Goal**: Guarantee 100% byte-for-byte reproducibility, reserved-word collision aliasing, and idempotent regeneration.

**Independent Test**: Execute the adapter repeatedly against a golden SiteSpec snapshot fixture, assert zero byte diff across runs, and test collision resolution with reserved GraphQL keywords.

### Tests for User Story 6
- [x] T037 [P] [US6] Create collision handling and naming validator tests in `packages/wpgraphql-adapter/tests/validators.test.ts`.
- [x] T038 [P] [US6] Create golden snapshot tests asserting byte-for-byte identical output in `packages/wpgraphql-adapter/tests/deterministic.test.ts`.

### Implementation for User Story 6
- [x] T039 [P] [US6] Implement collision aliasing rules and symbol mapping generator in `packages/wpgraphql-adapter/src/validators/naming-rules.ts`.
- [x] T040 [US6] Create comprehensive golden fixture at `packages/wpgraphql-adapter/tests/fixtures/golden-sitespec.json` covering entities, taxonomies, ACF fields, relationships, and settings.
- [x] T041 [US6] Verify idempotent file emission and provenance banner inclusion across all rendered artifacts.

**Checkpoint**: Full test suite passes; deterministic output verified.

---

## Phase 9: Polish & Cross-Cutting Integration

**Purpose**: Pipeline integration, package exports, documentation, and quickstart execution.

- [x] T042 [P] Export all public APIs, types, and compilers in `packages/wpgraphql-adapter/src/index.ts`.
- [x] T043 [P] Create package README at `packages/wpgraphql-adapter/README.md` explaining schema exposure role and usage.
- [x] T044 Execute and verify `specs/006-wpgraphql-adapter-v1/quickstart.md` validation workflow.
- [x] T045 Build package with `npm run build --workspace=packages/wpgraphql-adapter` and verify clean type checking.

---

## Dependencies & Execution Order

### Phase Dependencies
- **Phase 1 (Setup)**: Can start immediately.
- **Phase 2 (Foundational)**: Depends on Phase 1 completion. **Blocks all User Stories**.
- **Phase 3 (US1 - MVP)**: Depends on Phase 2. Delivers core entity & CPT exposure.
- **Phase 4 (US2)**: Depends on Phase 3. Adds taxonomy exposure.
- **Phase 5 (US3)**: Depends on Phase 3. Adds ACF field exposure.
- **Phase 6 (US4)**: Depends on Phase 3 and Phase 5. Adds relationship exposure.
- **Phase 7 (US5)**: Depends on Phase 2. Adds global settings exposure.
- **Phase 8 (US6)**: Depends on Phases 3-7. Validates collision handling and determinism.
- **Phase 9 (Polish)**: Depends on all user stories being complete.

---

## Parallel Execution Opportunities

- **Phase 1 Setup**: T002, T003 can run in parallel after T001.
- **Phase 2 Foundational**: T004, T005, T006, T007, T008 can all run in parallel.
- **User Story Test & Model Creation**: In each story, test tasks marked `[P]` can be authored in parallel with or prior to model implementations.
- **User Story 5 (Settings)**: Can be implemented in parallel with User Story 2/3/4 as it only depends on the foundational layer.

---

## Implementation Strategy: MVP First

1. **Step 1**: Complete Phase 1 (Setup) and Phase 2 (Foundational).
2. **Step 2**: Complete Phase 3 (User Story 1 - Entity & CPT Exposure).
3. **Step 3 - STOP & VALIDATE**: Run `normalizer-entities.test.ts` and `render-cpt.test.ts`. This confirms basic CPTs are exposed in WPGraphQL without manual admin work (**MVP Deliverable**).
4. **Step 4**: Incrementally deliver US2 (Taxonomies), US3 (ACF Fields), US4 (Relationships), US5 (Settings).
5. **Step 5**: Execute US6 (Determinism & Golden Snapshots) and Phase 9 (Polish).
