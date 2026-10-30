---
description: "Task list for ACF Adapter v1 implementation"
---

# Tasks: ACF Adapter v1

**Input**: Design documents from `/specs/005-acf-adapter-v1/`
**Prerequisites**: `spec.md`, `plan.md`, `research.md`, `data-model.md`, `contracts/public-api.md`, `quickstart.md`
**Tests**: Unit tests, golden snapshot tests, and deterministic repeatability tests are required per specification.
**Organization**: Tasks are grouped by user story to enable independent implementation and testing of each story.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: Can run in parallel (different files, no dependencies)
- **[Story]**: Which user story this task belongs to (e.g. US1, US2, US3, US4, US5)
- Include exact file paths in descriptions

---

## Phase 1: Setup (Shared Infrastructure)

**Purpose**: Package initialization, TypeScript configuration, testing setup, and workspace integration.

- [x] T001 Initialize package structure in `packages/acf-adapter/package.json` with scripts (`build`, `test`) and dependencies (`@sitespec/core`, `typescript`, `vitest`).
- [x] T002 [P] Create TypeScript configuration in `packages/acf-adapter/tsconfig.json` targeting ES2022 with ESM module resolution and strict mode.
- [x] T003 [P] Configure Vitest test runner configuration in `packages/acf-adapter/vitest.config.ts`.
- [x] T004 Create package root entrypoint stub in `packages/acf-adapter/src/index.ts`.

---

## Phase 2: Foundational (Blocking Prerequisites)

**Purpose**: Core data models, types, and compiler pipeline orchestration required by all user stories.

**⚠️ CRITICAL**: No user story implementation can begin until these foundational types and skeleton interfaces are in place.

- [x] T005 [P] Define Canonical Content Model interfaces (`CanonicalContentModel`, `CanonicalEntityModel`, `CanonicalFieldGroup`, `CanonicalField`, `CanonicalLocationRule`) in `packages/acf-adapter/src/types/canonical.ts` matching `specs/005-acf-adapter-v1/data-model.md`.
- [x] T006 [P] Define native ACF target schemas (`AcfJsonFieldGroup`, `AcfJsonField`, `AcfJsonLocationRule`) in `packages/acf-adapter/src/types/acf.ts` matching ACF 6 JSON sync standards.
- [x] T007 [P] Implement deterministic naming and key generator utilities (`group_sitespec_<entity_slug>`, `field_<entity_slug>_<field_slug>`, sanitization to `snake_case`, and collision checks against WordPress core columns `post_title`, `post_content`, `post_excerpt`, `ID`) in `packages/acf-adapter/src/compiler/naming.ts`.
- [x] T008 [P] Implement location rule compiler (`post_type == <entity_slug>`) in `packages/acf-adapter/src/compiler/location.ts`.
- [x] T009 Implement compiler pipeline orchestrator (`generateACF`, `normalizeToContentModel`, `compileContentModelToACF`, `renderACFOutput`) in `packages/acf-adapter/src/pipeline.ts`.
- [x] T010 Create reusable test fixtures with sample SiteSpec entities in `packages/acf-adapter/tests/fixtures/sample-specs.ts`.

**Checkpoint**: Foundation ready — user story implementation can now begin.

---

## Phase 3: User Story 1 - Deterministic Field Group & Basic Field Generation (Priority: P1) 🎯 MVP

**Goal**: Transform SiteSpec entity definitions into deterministic ACF Field Groups containing scalar and media fields (`text`, `textarea`, `richText`, `number`, `boolean`, `select`, `date`, `url`, `email`, `image`, `gallery`, `file`).

**Independent Test**: Provide a SiteSpec with scalar and media fields, run `generateACF(spec)`, and verify the emitted ACF JSON structure has exact field group keys, field keys, and correct ACF types (`text`, `textarea`, `wysiwyg`, `number`, `true_false`, `select`, `date_picker`, `url`, `email`, `image`, `gallery`, `file`).

### Tests for User Story 1

- [x] T011 [P] [US1] Create unit tests for basic scalar and media field mappings in `packages/acf-adapter/tests/unit/basic-fields.test.ts`.

### Implementation for User Story 1

- [x] T012 [P] [US1] Implement entity-to-field-group resolver (`normalizeEntityToGroup`) in `packages/acf-adapter/src/normalizer/entities.ts`.
- [x] T013 [P] [US1] Implement scalar field normalizers (`text`, `textarea`, `richText`, `number`, `boolean`, `select`, `date`, `url`, `email`) in `packages/acf-adapter/src/normalizer/fields.ts`.
- [x] T014 [P] [US1] Implement media field normalizers (`image`, `gallery`, `file`) with return formats in `packages/acf-adapter/src/normalizer/fields.ts`.
- [x] T015 [US1] Implement ACF JSON field group compiler for basic fields in `packages/acf-adapter/src/compiler/index.ts`.
- [x] T016 [US1] Implement ACF JSON file renderer producing `acf-json/group_<key>.json` in `packages/acf-adapter/src/renderers/json.ts`.
- [x] T017 [US1] Wire basic field compilation into `packages/acf-adapter/src/index.ts` and verify all US1 tests pass.

**Checkpoint**: User Story 1 (MVP) is fully functional and testable independently.

---

## Phase 4: User Story 2 - Validation Rules & Constraint Mapping (Priority: P2)

**Goal**: Map SiteSpec field validation constraints (`required: true`, `minLength`, `maxLength`, `min`, `max`, `options`) to corresponding ACF field validation parameters (`required: 1`, `maxlength`, `min`, `max`, `choices`).

**Independent Test**: Pass a SiteSpec entity with diverse validation constraints, compile to ACF, and verify that all ACF fields enforce identical bounds and choices.

### Tests for User Story 2

- [x] T018 [P] [US2] Create unit tests for validation rule transformations in `packages/acf-adapter/tests/unit/validation-rules.test.ts`.

### Implementation for User Story 2

- [x] T019 [US2] Implement validation transformer mapping `required`, `minLength`, `maxLength`, `min`, `max`, and choice lists to canonical model in `packages/acf-adapter/src/normalizer/validations.ts`.
- [x] T020 [US2] Update field compiler in `packages/acf-adapter/src/compiler/index.ts` to attach ACF validation properties (`required: 0 | 1`, `maxlength`, `min`, `max`, `choices: Record<string, string>`).
- [x] T021 [US2] Add empty choices validation failure check in `packages/acf-adapter/src/normalizer/validations.ts`.

**Checkpoint**: User Stories 1 and 2 work together independently.

---

## Phase 5: User Story 3 - Compound Structures: Groups & Repeaters (Priority: P3)

**Goal**: Transform compound SiteSpec field structures (`group` and `repeater`) into ACF `group` and `repeater` fields with nested `sub_fields`, enforcing max nesting depth = 2.

**Independent Test**: Define an entity with nested `group` structures and `repeater` lists of sub-fields, run the compiler, and confirm valid nested `sub_fields` trees with unique keys and max depth enforcement.

### Tests for User Story 3

- [x] T022 [P] [US3] Create unit tests for `group` and `repeater` nesting and depth validation in `packages/acf-adapter/tests/unit/compound-structures.test.ts`.

### Implementation for User Story 3

- [x] T023 [US3] Implement compound field normalizer in `packages/acf-adapter/src/normalizer/compound.ts` mapping `group` and `repeater` structures and recursively resolving sub-fields up to depth 2.
- [x] T024 [US3] Add nesting depth guard in `packages/acf-adapter/src/normalizer/compound.ts` that throws descriptive errors if depth > 2 or if a repeater is nested within a repeater.
- [x] T025 [US3] Update deterministic key generator in `packages/acf-adapter/src/compiler/naming.ts` for sub-fields (`field_<entity>_<parent>_<child>`).
- [x] T026 [US3] Implement ACF compiler for `group` and `repeater` with `sub_fields`, `layout: 'block' | 'table'`, and `button_label` in `packages/acf-adapter/src/compiler/index.ts`.

**Checkpoint**: User Stories 1, 2, and 3 work together independently.

---

## Phase 6: User Story 4 - Entity Relationship Fields (Priority: P4)

**Goal**: Compile SiteSpec entity references (one-to-one, one-to-many, many-to-many) into ACF `post_object` and `relationship` fields with target post type filtering and cardinality limits.

**Independent Test**: Define entities with relationship fields (e.g. Service -> Testimonial), compile, and verify ACF fields contain `post_type: ['testimonial']`, correct cardinality (`max: 1` or unbounded), and clean decoupling from WPGraphQL.

### Tests for User Story 4

- [x] T027 [P] [US4] Create unit tests for relationship field mapping and cardinality in `packages/acf-adapter/tests/unit/relationships.test.ts`.

### Implementation for User Story 4

- [x] T028 [US4] Implement relationship normalizer mapping entity references to canonical relationships in `packages/acf-adapter/src/normalizer/relationships.ts`.
- [x] T029 [US4] Implement ACF compiler for relationships in `packages/acf-adapter/src/compiler/index.ts`: map single-references (`one_to_one`, `many_to_one`) to `post_object` or `relationship` with `max: 1`, and multi-references (`one_to_many`, `many_to_many`) to `relationship` with post type filters.
- [x] T030 [US4] Validate target post types exist or match known entity slugs, logging warnings for unresolvable entity references in `packages/acf-adapter/src/normalizer/relationships.ts`.

**Checkpoint**: User Stories 1 through 4 work together independently.

---

## Phase 7: User Story 5 - Deterministic Naming, Editor Usability & Drift-Free Regeneration (Priority: P5)

**Goal**: Ensure deterministic key generation, anti-tampering provenance headers, user-friendly editor instructions, PHP registration export, and idempotent regeneration.

**Independent Test**: Run the generator multiple times on the same spec to ensure 100% byte-for-byte identical output; verify provenance headers are present; verify PHP output generates valid `acf_add_local_field_group` code.

### Tests for User Story 5

- [x] T031 [P] [US5] Create idempotency and snapshot tests in `packages/acf-adapter/tests/unit/idempotency.test.ts`.
- [x] T032 [P] [US5] Create golden tests against realistic schemas (Consulting, Veterinary Clinic, Law Firm) in `packages/acf-adapter/tests/golden/acf-generation.golden.test.ts`.

### Implementation for User Story 5

- [x] T033 [US5] Implement PHP renderer generating `acf_add_local_field_group()` arrays in `packages/acf-adapter/src/renderers/php.ts`.
- [x] T034 [US5] Implement anti-tampering provenance headers across JSON and PHP outputs (`packages/acf-adapter/src/renderers/json.ts`, `packages/acf-adapter/src/renderers/php.ts`).
- [x] T035 [US5] Implement editor usability enhancements (converting field descriptions to ACF `instructions`, clear humanized `label` fallbacks) in `packages/acf-adapter/src/normalizer/fields.ts`.
- [x] T036 [US5] Ensure complete export of public contracts (`generateACF`, `normalizeToContentModel`, `compileContentModelToACF`, `renderACFOutput`) in `packages/acf-adapter/src/index.ts`.

**Checkpoint**: All user stories functional, idempotent, and verified by tests.

---

## Phase 8: Polish & Cross-Cutting Concerns

**Purpose**: Documentation, validation guide verification, and monorepo integration.

- [x] T037 [P] Create `packages/acf-adapter/README.md` with package usage, supported field matrix, and architecture documentation.
- [x] T038 Verify end-to-end execution of validation scenarios in `specs/005-acf-adapter-v1/quickstart.md`.
- [x] T039 Run monorepo typecheck and build across all packages (`pnpm build`).

---

## Dependencies & Execution Order

### Phase Dependencies

- **Setup (Phase 1)**: No dependencies — can start immediately.
- **Foundational (Phase 2)**: Depends on Phase 1 — BLOCKS all user stories.
- **User Stories (Phase 3+)**: Depend on Phase 2 completion.
  - Phase 3 (US1 - MVP): Core scalar & media fields + JSON renderer.
  - Phase 4 (US2): Validation rules & constraints (depends on US1 field normalizer).
  - Phase 5 (US3): Compound structures / repeaters (depends on US1 field normalizer).
  - Phase 6 (US4): Relationship fields (depends on US1 compiler).
  - Phase 7 (US5): Provenance, PHP renderer, and golden snapshot tests.
- **Polish (Phase 8)**: Depends on all user stories being complete.

### Parallel Opportunities

- Tasks marked `[P]` within each phase can be executed in parallel:
  - T002, T003 in Phase 1
  - T005, T006, T007, T008 in Phase 2
  - T011 test and T012, T013, T014 implementation in Phase 3
  - T018 test in Phase 4
  - T022 test in Phase 5
  - T027 test in Phase 6
  - T031, T032 tests in Phase 7
  - T037 documentation in Phase 8

---

## Implementation Strategy

### MVP First (User Story 1 Only)
1. Complete Phase 1: Setup (`packages/acf-adapter` package, tsconfig, vitest).
2. Complete Phase 2: Foundational (types, naming, pipeline skeleton).
3. Complete Phase 3: User Story 1 (scalar + media fields, JSON renderer).
4. Run `pnpm test` on `basic-fields.test.ts` to validate MVP.

### Incremental Delivery
1. Add US2: Validation constraints.
2. Add US3: Groups & Repeaters (depth 2).
3. Add US4: Relationships.
4. Add US5: PHP renderer, anti-tampering provenance, and golden tests.
5. Final polish and build verification.
