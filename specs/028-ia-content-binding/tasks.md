# Tasks: 028 IA-First Content Hydration & Dynamic Block Binding

**Input**: Design documents from `/specs/028-ia-content-binding/`
**Prerequisites**: plan.md, spec.md, research.md, data-model.md, contracts/

## Format: `[ID] [P?] [Story] Description`
- **[P]**: Can run in parallel (different files, no dependencies)
- **[Story]**: Which user story this task belongs to (e.g. US1, US2, US3)

---

## Phase 1: Setup & Block Definitions

**Purpose**: Ensure all core block schemas are defined and aligned between SiteSpec and Payload CMS

- [x] T001 [P] Ensure Payload Block schemas in `packages/payload-adapter/src/generators/blocks.ts` include all block types: `HeroBlock`, `StatsBlock`, `FeaturesBlock`, `TestimonialsBlock`, `CtaBlock`, and `MediaGalleryBlock`.
- [x] T002 [P] Export all block definitions in `packages/payload-adapter/src/generators/blocks.ts` for registration in collections.

---

## Phase 2: Foundational (Payload Pages Collection & Config)

**Purpose**: Core CMS collection that stores top-level routes with dynamic layout blocks

- [x] T003 Generate `Pages` collection definition in `packages/payload-adapter/src/generators/collections.ts`:
  - `title` (text, required)
  - `slug` (text, required, unique, indexed)
  - `meta` (group with `description`)
  - `layout` (polymorphic blocks array matching all exported block types)
- [x] T004 Update `packages/payload-adapter/src/generators/config.ts` to import and register the `Pages` collection alongside existing collections.
- [x] T005 Write unit test in `packages/payload-adapter/tests/pages-collection.test.ts` verifying that `Pages` collection and its block fields are generated correctly.

**Checkpoint**: Foundation ready - Payload CMS now has a `Pages` collection with full block field schema.

---

## Phase 3: User Story 1 - IA-Driven Pages Seeding in Payload CMS (Priority: P1) 🎯 MVP

**Goal**: Seed full page documents with complete block properties for all routes declared in `sitespec.yaml` upon initial startup.

- [x] T006 [US1] Update `packages/payload-adapter/src/generators/seed.ts` to accept `spec: SiteSpecV1` and compile `SEED_DATA.pages`:
  - Map each route (`/`, `/about`, `/services`, `/contact`) to slug (`home`, `about`, `services`, `contact`)
  - Map each section's type and props to corresponding Payload block format (`blockType: 'hero'`, `blockType: 'stats'`, etc.)
- [x] T007 [US1] Update `packages/payload-adapter/src/adapter.ts` to pass the full `spec` to `generateSeedScript(spec)`.
- [x] T008 [US1] Update seeder execution loop in `seed.ts` to ensure `pages` records are created via Payload Local API (`payload.create({ collection: 'pages', data })`).
- [x] T009 [US1] Write unit test in `packages/payload-adapter/tests/seed-generator.test.ts` asserting that `SEED_DATA.pages` contains all expected page records and block instances.

**Checkpoint**: At this point, running Payload CMS boots with populated page documents and blocks ready for editing in `/admin`.

---

## Phase 4: User Story 2 - Dynamic Astro Block Dispatcher with Live CMS Binding (Priority: P2)

**Goal**: Enable Astro pages to dynamically fetch page layout blocks from Payload CMS REST API and render the appropriate Astro components.

- [x] T010 [US2] Create universal `<BlockDispatcher blocks={blocks} />` in `packages/astro-generator/src/interactive/templates/block-dispatcher.ts`:
  - Dispatches `hero` → `Hero.astro`
  - Dispatches `stats` → `Stats.astro`
  - Dispatches `features` → `FeatureGrid.astro`
  - Dispatches `cta` → `CTA.astro`
  - Dispatches `testimonials` → `Testimonials.astro`
  - Dispatches `media-gallery` / `mediaGallery` → `MediaGallery.astro`
  - Renders graceful development comment or pill for unknown block types.
- [x] T011 [US2] Update `packages/astro-generator/src/pipeline/07-emit-files.ts` to emit `src/components/registry/BlockDispatcher.astro`.
- [x] T012 [US2] Update page generation in `07-emit-files.ts` to include CMS client fetch:
  - Query `http://localhost:3000/api/pages?where[slug][equals]=${slug}` with a 1500ms timeout
  - Render `<BlockDispatcher blocks={pageBlocks} />` using CMS blocks when available.
- [x] T013 [US2] Write unit test in `packages/astro-generator/tests/block-dispatcher.test.ts` testing dispatcher output and fallback handling.

**Checkpoint**: Edits published in Payload CMS admin show up on Astro website upon browser reload!

---

## Phase 5: User Story 3 - Resilient Offline Static Fallback (Priority: P3)

**Goal**: Guarantee that if Payload CMS is offline or unreachable, Astro falls back seamlessly to the static blocks declared in `sitespec.yaml`.

- [x] T014 [US3] In `packages/astro-generator/src/pipeline/07-emit-files.ts`, wrap the CMS fetch in `try/catch`:
  - When CMS fetch fails or times out, assign `pageBlocks = staticFallbackBlocks`
  - Log warning `[Astro] CMS unavailable, using static fallback for /${slug}`
- [x] T015 [US3] Verify offline build resilience by running an Astro build when port 3000 is down.

---

## Phase 6: Polish & End-to-End Verification

**Purpose**: Regenerate demo project, run test suite, and verify live workflow

- [x] T016 Build all packages (`pnpm build`).
- [x] T017 Run full test suite (`pnpm test`).
- [x] T018 Regenerate `my-headless-corp` (`sitespec generate my-headless-corp/sitespec.yaml --cms payload --out my-headless-corp`).
- [x] T019 Perform end-to-end verification in browser:
  - Start servers from Studio (`http://localhost:3456`)
  - Log into CMS (`http://localhost:3000/admin`) and verify `Pages` collection is pre-seeded with Home, About, etc.
  - Edit the Hero headline in CMS and save
  - Refresh Web preview (`http://localhost:4321`) and verify the updated headline appears live!

---

## Dependencies & Execution Order

- **Phase 1 (Setup)**: T001 → T002
- **Phase 2 (Foundational Pages Collection)**: T003 → T004 → T005 (Blocks Phase 3)
- **Phase 3 (US1 - Seeding)**: T006 → T007 → T008 → T009 (Delivers MVP CMS population!)
- **Phase 4 (US2 - Dynamic Dispatcher)**: T010 → T011 → T012 → T013
- **Phase 5 (US3 - Offline Fallback)**: T014 → T015
- **Phase 6 (Polish & Verification)**: T016 → T017 → T018 → T019
