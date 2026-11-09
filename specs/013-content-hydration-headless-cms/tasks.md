# Tasks: Phase 5 – Content Hydration & Headless CMS Adapters

**Input**: Design documents from `/specs/013-content-hydration-headless-cms/`
**Prerequisites**: [plan.md](./plan.md) (required), [spec.md](./spec.md) (required), [research.md](./research.md), [data-model.md](./data-model.md), [contracts/](./contracts/), [quickstart.md](./quickstart.md)

## Format: `[ID] [P?] [Story] Description with exact file paths`

- **[P]**: Can run in parallel (different files, independent dependencies)
- **[Story]**: [US1], [US2], [US3] (maps to user stories in spec.md)
- Every task includes an exact target file path

---

## Phase 1: Setup (Shared Infrastructure)

**Purpose**: Initialize contract definitions and shared type interfaces for hydration and CMS adapters.

- [x] T001 [P] Define `HydratedRecord`, `HydratedDataset`, and `ContentFieldType` interfaces in `packages/content-model/src/types.ts`
- [x] T002 [P] Define headless CMS bundle export options and result interfaces in `packages/adapter-framework/src/types.ts`
- [x] T003 [P] Export new hydration and CMS adapter contracts from `packages/content-model/src/index.ts` and `packages/adapter-framework/src/index.ts`

---

## Phase 2: Foundational (Blocking Prerequisites)

**Purpose**: Core seeding and schema mapping engines required by mock hydration and all CMS adapters.

- [x] T004 Implement deterministic pseudo-random hash seeder in `src/hydration/seeder.ts`
- [x] T005 Implement relational dependency resolver ensuring foreign key integrity in `src/hydration/relational-resolver.ts`
- [x] T006 Implement canonical data-type contract mapper (translating SiteSpec types `string`, `text`, `markdown`, `number`, `boolean`, `image`, `media`, `reference`, `repeater` to target CMS types) in `packages/adapter-framework/src/contract-mapper.ts`

**Checkpoint**: Foundation ready — User Story implementation can proceed.

---

## Phase 3: User Story 1 - Realistic Sector-Specific Mock Data Hydration (Priority: P1) 🎯 MVP

**Goal**: Automatically synthesize rich, sector-specific mock seed data for declared entities and collections, guaranteeing zero-empty-state static site generation for dynamic routes (`/services/[slug]`, `/case-studies/[slug]`).

**Independent Test**: Run `npx vitest run packages/astro-generator/tests/hydration.test.ts` to confirm dynamic collection routes render rich mock data with zero undefined parameters or empty cards across archetypes.

### Tests for User Story 1

- [x] T007 [P] [US1] Create unit tests for mock data generator in `tests/unit/hydration.test.ts`
- [x] T008 [P] [US1] Create integration test for Astro generator zero-empty-state route hydration in `packages/astro-generator/tests/hydration.test.ts`

### Implementation for User Story 1

- [x] T009 [P] [US1] Create sector content dictionary for Professional Services (Accounting, Legal, Consulting) in `src/hydration/dictionaries/professional-services.ts`
- [x] T010 [P] [US1] Create sector content dictionary for Local Business (Veterinary, Medical, Construction) in `src/hydration/dictionaries/local-business.ts`
- [x] T011 [P] [US1] Create sector content dictionary for Digital Products & SaaS in `src/hydration/dictionaries/digital-saas.ts`
- [x] T012 [P] [US1] Create sector content dictionary for Complex Enterprise in `src/hydration/dictionaries/enterprise.ts`
- [x] T013 [US1] Implement core `MockDataGenerator` engine in `src/hydration/mock-generator.ts` (consuming seeder T004, resolver T005, and sector dictionaries T009-T012)
- [x] T014 [US1] Update Astro route resolver `packages/astro-generator/src/pipeline/03-resolve-routes.ts` to hydrate dynamic `[slug]` routes with mock collection records
- [x] T015 [US1] Integrate mock hydration dataset emission into Astro generator entrypoint `packages/astro-generator/src/generator.ts` (writing `src/data/mock-content.json` and generating static params)

**Checkpoint**: User Story 1 (MVP) is fully functional and independently testable. Dynamic routes build with realistic, populated mock content.

---

## Phase 4: User Story 2 - Headless CMS Content Model Synchronization (WordPress + ACF + WPGraphQL) (Priority: P2)

**Goal**: Automatically compile canonical SiteSpec entity schemas into WordPress Custom Post Types (CPTs), ACF field group configurations (JSON and PHP), and WPGraphQL schemas with bidirectional relationships.

**Independent Test**: Run `npx vitest run packages/wordpress-adapter/tests/adapter-contract.test.ts` to verify exported CPTs, ACF JSON field groups, and GraphQL queries.

### Tests for User Story 2

- [x] T016 [P] [US2] Create unit test for WordPress CPT generator in `packages/wordpress-adapter/tests/cpt-generator.test.ts`
- [x] T017 [P] [US2] Create unit test for ACF field group generator in `packages/wordpress-adapter/tests/acf-generator.test.ts`
- [x] T018 [P] [US2] Create integration test for WPGraphQL schema and query export in `packages/wordpress-adapter/tests/graphql-generator.test.ts`

### Implementation for User Story 2

- [x] T019 [P] [US2] Implement WordPress CPT registration generator with `show_in_graphql: true` and single/plural names in `packages/wordpress-adapter/src/generators/cpt-generator.ts`
- [x] T020 [P] [US2] Implement ACF field group generator emitting `acf-json/group_{entity}.json` and PHP registration arrays in `packages/wordpress-adapter/src/generators/acf-generator.ts`
- [x] T021 [US2] Implement WPGraphQL schema mapper and query fragment emitter in `packages/wordpress-adapter/src/generators/graphql-generator.ts`
- [x] T022 [US2] Integrate CPT, ACF, and WPGraphQL generators into `WordPressCMSAdapter` in `packages/wordpress-adapter/src/adapter.ts`

**Checkpoint**: User Story 2 is complete. WordPress, ACF, and WPGraphQL artifacts compile deterministically from canonical content models.

---

## Phase 5: User Story 3 - Multi-CMS Schema Compatibility (Sanity & Payload CMS) (Priority: P3)

**Goal**: Extend headless CMS synchronization to TypeScript-native Payload CMS collections and Sanity Studio document definitions.

**Independent Test**: Run `npx vitest run packages/payload-adapter/tests/contract.test.ts packages/sanity-adapter/tests/contract.test.ts`.

### Tests for User Story 3

- [x] T023 [P] [US3] Add contract test for Payload collection schema emission in `packages/payload-adapter/tests/collections.test.ts`
- [x] T024 [P] [US3] Add contract test for Sanity schema type definition emission in `packages/sanity-adapter/tests/schema.test.ts`

### Implementation for User Story 3

- [x] T025 [P] [US3] Implement Payload CMS `CollectionConfig` generator in `packages/payload-adapter/src/generators/collection-generator.ts`
- [x] T026 [US3] Integrate collection generator into `PayloadCMSAdapter` in `packages/payload-adapter/src/adapter.ts`
- [x] T027 [P] [US3] Implement Sanity Studio schema object generator in `packages/sanity-adapter/src/generators/schemas.ts`
- [x] T028 [US3] Integrate schema generator into `SanityCMSAdapter` in `packages/sanity-adapter/src/adapter.ts`

**Checkpoint**: All three CMS adapters (WordPress/ACF, Payload, Sanity) execute cleanly and achieve schema parity with SiteSpec models.

---

## Phase 6: Polish & Cross-Cutting Concerns

**Purpose**: Validation across the 10 cross-industry archetypes, documentation, and performance verification.

- [x] T029 [P] Run quickstart validation test matrix covering all 10 archetypes in `tests/matrix/factory-validation-program.test.ts`
- [x] T030 [P] Verify end-to-end static generation build time remains under 15 seconds across all validation archetypes
- [x] T031 Update platform documentation and Phase 5 checklist in `ROADMAP.md`
