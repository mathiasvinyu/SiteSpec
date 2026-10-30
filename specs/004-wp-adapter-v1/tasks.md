# Tasks: WordPress Adapter v1

**Input**: Design documents from `/specs/004-wp-adapter-v1/` (`spec.md`, `plan.md`, `data-model.md`, `contracts/`, `research.md`, `quickstart.md`).  
**Prerequisites**: Validated SiteSpec v1 document model and core package (`@sitespec/core`).  
**Organization**: Tasks are grouped by user story to enable independent implementation and testing of each story.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: Can run in parallel (different files, no dependencies)
- **[Story]**: Which user story this task belongs to (`US1`, `US2`, `US3`, `US4`, `US5`)
- Exact file paths are provided for each task.

---

## Phase 1: Setup (Workspace & Infrastructure)

**Purpose**: Initialize the `packages/wordpress-adapter` package within the monorepo workspace.

- [X] T001 Initialize package directory and configure `packages/wordpress-adapter/package.json` with `@sitespec/core` workspace dependency and TypeScript build scripts
- [X] T002 [P] Create `packages/wordpress-adapter/tsconfig.json` extending root TypeScript configuration for ESM module output
- [X] T003 [P] Setup Vitest test configuration and test script in `packages/wordpress-adapter/vitest.config.ts`

---

## Phase 2: Foundational (Types, Constraints & Provenance)

**Purpose**: Core types, intermediate representation (WP-IR) schema, string helpers, and WordPress constraint validators that MUST be complete before ANY user story can be implemented.

**⚠️ CRITICAL**: Foundational tasks must be completed before implementing user stories.

- [X] T004 Define complete Intermediate WordPress Model Definition (WP-IR) TypeScript interfaces (`WordPressModelDefinition`, `CPTDefinition`, `TaxonomyDefinition`, `NavigationDefinition`, `SettingsDefinition`, `RelationshipDefinition`, `WordPressArtifactBundle`, `WordPressAdapterOptions`) in `packages/wordpress-adapter/src/types.ts`
- [X] T005 [P] Implement naming and string transformation utilities (snake_case, kebab-case, title formatting) in `packages/wordpress-adapter/src/utils/formatting.ts`
- [X] T006 [P] Implement provenance metadata generator and standardized PHP/JSON anti-tampering comment banners in `packages/wordpress-adapter/src/utils/provenance.ts`
- [X] T007 Implement WordPress reserved words dictionary (e.g. `post`, `page`, `attachment`, `revision`, `nav_menu_item`, `action`, `theme`, `category`, `tag`) and slug constraint validators (CPT $\le$ 20 chars, taxonomy $\le$ 32 chars) in `packages/wordpress-adapter/src/validators/slug-rules.ts`
- [X] T008 Implement pre-flight validation orchestrator (`validateWordPressMapping`) in `packages/wordpress-adapter/src/validators/index.ts`
- [X] T009 [P] Create Golden SiteSpec test fixture in `packages/wordpress-adapter/tests/fixtures/golden-sitespec.yaml`

**Checkpoint**: Foundation ready - intermediate models, string rules, and pre-flight validation operational.

---

## Phase 3: User Story 1 - Deterministic Custom Post Type & Taxonomy Generation (Priority: P1) 🎯 MVP

**Goal**: Transform SiteSpec entity and taxonomy definitions into abstract `CPTDefinition` and `TaxonomyDefinition` intermediate models, and render them as deterministic WordPress PHP registration files (`inc/post-types.php`, `inc/taxonomies.php`).

**Independent Test**: Provide a SiteSpec with multiple entities (`services`, `team`, `testimonials`) and custom taxonomies (`department`, `service-category`), run the adapter, and verify that `inc/post-types.php` and `inc/taxonomies.php` register the post types and taxonomies with matching labels, rewrite rules, REST API flags (`show_in_rest: true`), and exact taxonomy-to-CPT associations.

### Tests for User Story 1
- [X] T010 [P] [US1] Unit test for entity-to-CPT normalization, label generation, and slug validation in `packages/wordpress-adapter/tests/cpt-normalizer.test.ts`
- [X] T011 [P] [US1] Unit test for taxonomy normalization (built-in categories, tags, custom taxonomies) and CPT associations in `packages/wordpress-adapter/tests/taxonomy-normalizer.test.ts`
- [X] T012 [P] [US1] Snapshot test for PHP emission of CPTs and taxonomies in `packages/wordpress-adapter/tests/cpt-renderer.test.ts`

### Implementation for User Story 1
- [X] T013 [P] [US1] Implement entity-to-CPT mapper resolving singular/plural labels, slug rewrite, hierarchy, archive, and REST configuration in `packages/wordpress-adapter/src/normalizer/post-types.ts`
- [X] T014 [P] [US1] Implement taxonomy mapper categorizing built-in `category`/`post_tag` vs custom taxonomies, hierarchical flags, and CPT bindings in `packages/wordpress-adapter/src/normalizer/taxonomies.ts`
- [X] T015 [US1] Implement PHP renderer for custom post types emitting `register_post_type` calls with provenance in `packages/wordpress-adapter/src/renderers/php/post-types.ts`
- [X] T016 [US1] Implement PHP renderer for taxonomies emitting `register_taxonomy` and `register_taxonomy_for_object_type` calls with provenance in `packages/wordpress-adapter/src/renderers/php/taxonomies.ts`

**Checkpoint**: At this point, User Story 1 is fully functional. CPTs and taxonomies can be mapped to WP-IR and compiled into working WordPress registration code.

---

## Phase 4: User Story 2 - Navigation Structure & Menu Definitions (Priority: P2)

**Goal**: Transform SiteSpec navigation structures into `NavigationDefinition` and emit WordPress menu location registrations and hierarchical menu construction manifests (`inc/navigation.php`).

**Independent Test**: Define `primaryHeader`, `secondaryHeader`, and `footer` menus with multi-level hierarchical items, execute the adapter, and verify `inc/navigation.php` registers all menu locations via `register_nav_menus` and outputs deterministic menu trees preserving parent-child relationships and ordering.

### Tests for User Story 2
- [X] T017 [P] [US2] Unit test for navigation menu tree normalization and location mapping in `packages/wordpress-adapter/tests/navigation-normalizer.test.ts`
- [X] T018 [P] [US2] Snapshot test for navigation PHP emission in `packages/wordpress-adapter/tests/navigation-renderer.test.ts`

### Implementation for User Story 2
- [X] T019 [P] [US2] Implement navigation normalizer mapping `primaryHeader`, `footer`, and secondary menus into `NavigationDefinition` in `packages/wordpress-adapter/src/normalizer/navigation.ts`
- [X] T020 [US2] Implement PHP renderer emitting `register_nav_menus` and menu construction hooks with provenance in `packages/wordpress-adapter/src/renderers/php/navigation.ts`

**Checkpoint**: User Stories 1 and 2 are functional. Menus, locations, CPTs, and taxonomies compile deterministically.

---

## Phase 5: User Story 3 - Global Settings & Site Identity Generation (Priority: P3)

**Goal**: Transform SiteSpec site metadata and global business details (contact details, physical locations, social links) into `SettingsDefinition` and render native WordPress `register_setting` definitions with REST schemas (`inc/settings.php`) without relying on ACF.

**Independent Test**: Provide site identity and business info in SiteSpec, run the adapter, and verify `inc/settings.php` contains option registrations mapped to core options (`blogname`, `blogdescription`, `WPLANG`) and structured custom options with `show_in_rest` JSON Schemas.

### Tests for User Story 3
- [X] T021 [P] [US3] Unit test for settings normalization and REST schema generation in `packages/wordpress-adapter/tests/settings-normalizer.test.ts`
- [X] T022 [P] [US3] Snapshot test for settings PHP emission in `packages/wordpress-adapter/tests/settings-renderer.test.ts`

### Implementation for User Story 3
- [X] T023 [P] [US3] Implement settings normalizer mapping site metadata, company info, locations, and social links to typed options in `packages/wordpress-adapter/src/normalizer/settings.ts`
- [X] T024 [US3] Implement PHP renderer emitting `register_setting` calls with validation schemas and REST exposure in `packages/wordpress-adapter/src/renderers/php/settings.ts`

**Checkpoint**: User Stories 1, 2, and 3 are functional. Global settings are accessible via headless REST endpoints natively without ACF.

---

## Phase 6: User Story 4 - Content Relationship Modeling without ACF (Priority: P4)

**Goal**: Transform SiteSpec entity relationships (parent-child, categorical many-to-many, and cross-entity references) into native WordPress hierarchy, taxonomy object links, and typed post meta registrations (`inc/meta.php`).

**Independent Test**: Configure parent-child entities and cross-entity references in SiteSpec, execute the adapter, and verify that hierarchical post attributes are enabled on the CPT and cross-entity references are registered via `register_post_meta` with REST schema definitions.

### Tests for User Story 4
- [X] T025 [P] [US4] Unit test for relationship mapping (parent-child, cross-entity meta) in `packages/wordpress-adapter/tests/relationships-normalizer.test.ts`
- [X] T026 [P] [US4] Snapshot test for post meta PHP emission in `packages/wordpress-adapter/tests/meta-renderer.test.ts`

### Implementation for User Story 4
- [X] T027 [P] [US4] Implement relationship normalizer translating entity relationships into post hierarchy and `register_post_meta` schemas in `packages/wordpress-adapter/src/normalizer/relationships.ts`
- [X] T028 [US4] Implement PHP renderer emitting `register_post_meta` calls with typed REST validation in `packages/wordpress-adapter/src/renderers/php/meta.ts`

**Checkpoint**: Native relationships are fully modeled and exposed to headless APIs without ACF.

---

## Phase 7: User Story 5 - Provenance, Anti-Tampering, Manifest & End-to-End Orchestration (Priority: P5)

**Goal**: Orchestrate the complete two-stage compilation pipeline (`compileWordPressModel`, `renderWordPressPlugin`, `compileWordPressAdapter`), emit `plugin.php` bootstrap and `manifest.json`, and ensure idempotent regeneration with zero state drift.

**Independent Test**: Run `compileWordPressAdapter` on the Golden SiteSpec fixture, verify that `plugin.php`, `manifest.json`, and all `inc/*.php` files are emitted with matching SHA-256 hashes, and verify that re-running the adapter produces byte-for-byte identical output.

### Tests for User Story 5
- [X] T029 [P] [US5] Deterministic output test asserting 100% byte-for-byte reproducibility across runs in `packages/wordpress-adapter/tests/deterministic.test.ts`
- [X] T030 [P] [US5] End-to-end integration test running the complete adapter pipeline in `packages/wordpress-adapter/tests/integration.test.ts`

### Implementation for User Story 5
- [X] T031 [P] [US5] Implement `manifest.json` intermediate model renderer in `packages/wordpress-adapter/src/renderers/manifest/manifest.ts`
- [X] T032 [P] [US5] Implement main `plugin.php` bootstrap renderer (plugin headers, action hooks, autoloader includes) in `packages/wordpress-adapter/src/renderers/php/plugin-header.ts`
- [X] T033 [US5] Implement pipeline normalizer orchestrator `compileWordPressModel` uniting all normalizers in `packages/wordpress-adapter/src/normalizer/index.ts`
- [X] T034 [US5] Implement renderer bundle orchestrator `renderWordPressPlugin` uniting all renderers in `packages/wordpress-adapter/src/renderers/index.ts`
- [X] T035 [US5] Export public APIs (`compileWordPressModel`, `renderWordPressPlugin`, `compileWordPressAdapter`, `validateWordPressMapping`) in `packages/wordpress-adapter/src/index.ts`

**Checkpoint**: The complete WordPress Adapter v1 pipeline is integrated and tested.

---

## Phase 8: Polish & Cross-Cutting Concerns

**Purpose**: Verification against quality standards, CLI integration, and documentation.

- [X] T036 Add CLI integration command `sitespec generate --target wordpress` in `src/cli/sitespec.ts`
- [X] T037 [P] Execute quickstart validation guide and verify PHP syntax validity (`php -l`) on generated fixtures
- [X] T038 [P] Document package API, architecture, and extension points in `packages/wordpress-adapter/README.md`

---

## Dependencies & Execution Order

### Phase Dependencies
- **Setup (Phase 1)**: Can start immediately.
- **Foundational (Phase 2)**: Depends on Phase 1 completion; blocks all user stories.
- **User Stories (Phases 3–7)**:
  - **US1 (CPTs & Taxonomies)**: Can start immediately after Phase 2 (MVP).
  - **US2 (Navigation)**: Can start after Phase 2; independent of US1.
  - **US3 (Global Settings)**: Can start after Phase 2; independent of US1 & US2.
  - **US4 (Relationships)**: Can start after Phase 2; integrates with US1 CPT keys.
  - **US5 (Manifest & Pipeline)**: Depends on US1, US2, US3, and US4 normalizers/renderers.
- **Polish (Phase 8)**: Depends on all user stories completing.

### Parallel Opportunities
- Within Phase 1: `tsconfig.json` (T002) and `vitest.config.ts` (T003) can be created in parallel.
- Within Phase 2: Formatting utils (T005), provenance utils (T006), and golden fixture (T009) can run in parallel.
- Across Stories: Once Phase 2 is complete, US1 (T013, T014), US2 (T019), US3 (T023), and US4 (T027) can be developed concurrently by different agents/engineers.

---

## Implementation Strategy

### MVP First (User Story 1 Only)
1. Complete Phase 1: Setup (`package.json`, `tsconfig.json`, `vitest.config.ts`).
2. Complete Phase 2: Foundational (types, reserved words, validators, formatting, provenance).
3. Complete Phase 3: User Story 1 (CPT & Taxonomy normalizers and PHP renderers).
4. **Validate MVP**: Ensure `post-types.php` and `taxonomies.php` generate deterministically from SiteSpec.

### Incremental Delivery
1. Add Phase 4 (US2): Navigation locations and menu trees.
2. Add Phase 5 (US3): Global settings and business details via `register_setting` REST exposure.
3. Add Phase 6 (US4): Native relationships without ACF.
4. Add Phase 7 (US5): Full orchestration, `manifest.json`, and deterministic golden tests.
5. Add Phase 8: CLI integration and documentation.
