# Tasks: Full CMS Content Binding & Dynamic Data Hydration

**Input**: Design documents from `/specs/020-full-cms-content-binding/`
**Prerequisites**: plan.md, spec.md, research.md, data-model.md, contracts/

## Format: `[ID] [P?] [Story] Description`

- **[P]**: Can run in parallel (different files, no dependencies)
- **[Story]**: Which user story this task belongs to (US1: Dynamic Page Sections, US2: Globals & Navigation, US3: Dynamic Collection Routes)

---

## Phase 1: Setup (Shared Infrastructure)

**Purpose**: Define CMS client contracts, client generator modules, and globals contracts

- [x] T001 [P] Create CMS client interfaces and contract definitions in `packages/adapter-framework/src/client/types.ts`
- [x] T002 [P] Create Payload Globals generator skeleton in `packages/payload-adapter/src/generators/globals.ts`
- [x] T003 Export client interfaces from `packages/adapter-framework/src/index.ts`

---

## Phase 2: Foundational (Blocking Prerequisites)

**Purpose**: Core CMS client generator in `@sitespec/astro-generator` that enables resilient dynamic data querying in Astro

- [x] T004 Implement `generateCmsClient` in `packages/astro-generator/src/generators/cms-client.ts` emitting `src/lib/cms-client.ts` with timeout & fallback logic
- [x] T005 Unit test `generateCmsClient` in `packages/astro-generator/tests/cms-client.test.ts`
- [x] T006 Compile packages (`./node_modules/.bin/tsc -p packages/adapter-framework/tsconfig.json`)

**Checkpoint**: Core client generation engine is ready.

---

## Phase 3: User Story 1 - Dynamic CMS-Driven Page Sections (Priority: P1) 🎯 MVP

**Goal**: Homepage and page section components query live collection data from the CMS API with fallback to static mock data.

**Independent Test**: Spin up monorepo instance, update a service title in Payload Admin, refresh Astro site, and verify the title updates on the webpage.

### Tests for User Story 1
- [x] T007 [P] [US1] Unit test dynamic section hydration in `packages/astro-generator/tests/section-hydration.test.ts`
- [x] T008 [P] [US1] Test offline fallback resiliency when CMS is unreachable in `packages/astro-generator/tests/cms-client-offline.test.ts`

### Implementation for User Story 1
- [x] T009 [P] [US1] Update `generateIndexPage` in `packages/astro-generator/src/generators/pages.ts` to import `cmsClient` and fetch dynamic section data
- [x] T010 [P] [US1] Update `Hero.astro`, `FeatureGrid.astro`, and `Stats.astro` in `packages/astro-generator/src/templates/` to accept dynamic collection props
- [x] T011 [US1] Wire CMS client generation into `AstroGenerator.generate()` in `packages/astro-generator/src/generator.ts`

**Checkpoint**: Astro frontend renders dynamic CMS collections with offline resilience.

---

## Phase 4: User Story 2 - Global Site Settings & Navigation Management (Priority: P2)

**Goal**: Admins can edit navigation menus, header links, social links, and contact information directly in CMS Globals.

**Independent Test**: Navigate to Payload Admin Globals (`Site Settings` or `Navigation`), edit contact email or phone number, and verify the Astro layout renders the updated information.

### Tests for User Story 2
- [x] T012 [P] [US2] Add unit test asserting Payload globals emission in `packages/payload-adapter/tests/globals.test.ts`
- [x] T013 [P] [US2] Add unit test asserting `payload.config.ts` registers globals in `packages/payload-adapter/tests/globals.test.ts`

### Implementation for User Story 2
- [x] T014 [P] [US2] Implement `compileSiteSettingsGlobal` and `compileNavigationGlobal` in `packages/payload-adapter/src/generators/globals.ts`
- [x] T015 [US2] Update `generatePayloadConfig` in `packages/payload-adapter/src/generators/config.ts` to register `globals: [SiteSettingsGlobal, NavigationGlobal]`
- [x] T016 [US2] Update `DefaultLayout.astro` in `packages/astro-generator` to query `Navigation` and `SiteSettings` globals via `cmsClient`

**Checkpoint**: Site-wide navigation and settings are fully manageable from CMS Globals.

---

## Phase 5: User Story 3 - Dynamic Collection Detail Routes (`/[collection]/[slug]`) (Priority: P3)

**Goal**: Automatically scaffold dynamic Astro detail routes (`src/pages/[collection]/[slug].astro`) with `getStaticPaths()` for all collections.

**Independent Test**: Navigate to `http://localhost:4321/services/thermal-energy-optimization` and verify the full detail page loads with body text and deliverables.

### Tests for User Story 3
- [x] T017 [P] [US3] Unit test dynamic detail route generation in `packages/astro-generator/tests/dynamic-routes.test.ts`

### Implementation for User Story 3
- [x] T018 [P] [US3] Implement dynamic route generator `generateCollectionDetailRoute` in `packages/astro-generator/src/generators/dynamic-routes.ts`
- [x] T019 [US3] Implement Lexical RichText AST parser/renderer in `packages/astro-generator/src/components/RichText.astro`
- [x] T020 [US3] Wire dynamic route emission into `AstroGenerator.generate()` for all entities with `kind: 'collection'`

**Checkpoint**: Every collection has dedicated, SEO-friendly detail routes.

---

## Phase 6: Polish & Verification

**Purpose**: Synchronize live demo instance (`my-headless-corp`), update documentation, and verify full workspace test suite.

- [x] T021 Synchronize generated CMS client, globals, and dynamic routes into `my-headless-corp`
- [x] T022 Run complete test suite across workspace (`pnpm test`) to guarantee 100% green tests
- [x] T023 Update `specs/020-full-cms-content-binding/quickstart.md` with live verification steps
