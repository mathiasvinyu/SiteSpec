# Tasks: Astro Generator v1

**Input**: Design documents from `specs/003-astro-generator/` (`spec.md`, `plan.md`, `research.md`, `data-model.md`, `contracts/`, `quickstart.md`).

**Prerequisites**: `specs/003-astro-generator/plan.md` (architecture), `specs/003-astro-generator/spec.md` (user stories with priorities P1–P7).

**Implementation Focus**: Vertical slices producing demonstrable outcomes. Prove `SiteSpec ──▶ Validated ──▶ Generated ──▶ Buildable Astro Website` as quickly and reliably as possible.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: Can run in parallel (different files, no dependencies).
- **[Story]**: User story mapping from `spec.md` (`US1` to `US7`).
- Includes exact file paths in descriptions.

---

## Phase 1: Setup (Package & Monorepo Foundation)

**Purpose**: Set up `packages/astro-generator` workspace, package configuration, and build scaffolding.

- [x] T001 Initialize workspace `packages/astro-generator` with `package.json` and TypeScript configuration in `packages/astro-generator/tsconfig.json`
- [x] T002 Update root `package.json` to register `"workspaces": ["packages/*"]` and link `@sitespec/core` as local dependency in `packages/astro-generator/package.json`
- [x] T003 [P] Implement core TypeScript type definitions (`GenerateOptions`, `GenerationResult`, `ResolvedRoute`, `ResolvedSection`, `ResolvedNavigation`) in `packages/astro-generator/src/types.ts` per `specs/003-astro-generator/data-model.md`
- [x] T004 Export public API contract `generateAstroSite` stub in `packages/astro-generator/src/index.ts` matching `specs/003-astro-generator/contracts/generator-api.ts`

---

## Phase 2: Foundational (Scaffold Templates & File Emitter)

**Purpose**: Core infrastructure for Astro project file emission and template scaffolding.

**⚠️ CRITICAL**: Must be completed before user story page generation begins.

- [x] T005 Create baseline Astro project config templates: `packages/astro-generator/src/templates/config/astro.config.mjs.template`, `packages/astro-generator/src/templates/config/package.json.template`, and `packages/astro-generator/src/templates/config/tsconfig.json.template`
- [x] T006 [P] Create baseline CSS reset stylesheet in `packages/astro-generator/src/templates/styles/reset.css` and base layout template in `packages/astro-generator/src/templates/layouts/DefaultLayout.astro.template`
- [x] T007 Implement filesystem emitter and clean sync engine (`emitFile`, `syncDirectory`, manifest tracker `.sitespec-manifest.json`) in `packages/astro-generator/src/pipeline/07-emit-files.ts`
- [x] T008 Implement main generator pipeline coordinator function `generateAstroSite` in `packages/astro-generator/src/generator.ts`

**Checkpoint**: Foundation ready — generator can scaffold an empty valid Astro project structure.

---

## Phase 3: User Story 1 - Home Page Generation & Build Success (Priority: P1) 🎯 MVP

**Goal**: Transform a validated SiteSpec document into a working Astro project with a root Home Page (`index.astro`) that successfully builds (`npm run build`).

**Independent Test**: Load a minimal SiteSpec, run `generateAstroSite`, execute `npm run build` inside the generated directory, and verify exit code 0 and `dist/index.html` output.

### Tests for User Story 1
- [x] T009 [P] [US1] Create unit test for root home page generation in `tests/unit/home-page-generator.test.ts`
- [x] T010 [US1] Create end-to-end build verification test in `tests/golden/mvp-home-build.test.ts` validating that generated site builds with `astro build`

### Implementation for User Story 1
- [x] T011 [US1] Implement SiteSpec loader and pre-flight validation checker in `packages/astro-generator/src/pipeline/01-load-spec.ts`
- [x] T012 [US1] Implement root route resolver extracting `slug: "/"` / `isHome: true` into `src/pages/index.astro` in `packages/astro-generator/src/pipeline/03-resolve-routes.ts`
- [x] T013 [US1] Implement `.astro` page template renderer emitting `src/pages/index.astro` with DefaultLayout wrapping in `packages/astro-generator/src/pipeline/06-resolve-comps.ts`
- [x] T014 [US1] Wire pipeline stages (01-load ➔ 03-routes ➔ 07-emit) in `packages/astro-generator/src/generator.ts` to produce a runnable Astro home page project

**Checkpoint**: MVP Complete! A validated SiteSpec produces a build-ready Astro home page with exit code 0 on `npm run build`.

---

## Phase 4: User Story 2 - Multi-Page Routing & Structural Layouts (Priority: P2)

**Goal**: Support multi-page websites with nested routes (e.g. `/about`, `/services/consulting`) and layout template resolution (`default`, `landing`, `content`).

**Independent Test**: Run generator on a multi-page SiteSpec and verify that `src/pages/about.astro` and `src/pages/services/consulting.astro` are created with correct layout imports.

### Tests for User Story 2
- [x] T015 [P] [US2] Create unit test for hierarchical route and slug resolution in `tests/unit/route-resolver.test.ts`
- [x] T016 [US2] Create integration test verifying multi-page Astro file generation in `tests/integration/multi-page-generation.test.ts`

### Implementation for User Story 2
- [x] T017 [US2] Enhance route resolver in `packages/astro-generator/src/pipeline/03-resolve-routes.ts` to recursively resolve parent/child pages (`parentId` and nested `path`) into nested `.astro` files
- [x] T018 [P] [US2] Add layout templates `LandingLayout.astro.template` and `ContentLayout.astro.template` in `packages/astro-generator/src/templates/layouts/`
- [x] T019 [US2] Implement template-to-layout resolver mapping `spec.pageTemplates` to corresponding Astro layouts in `packages/astro-generator/src/pipeline/05-resolve-layout.ts`
- [x] T020 [US2] Update page emitter in `packages/astro-generator/src/pipeline/06-resolve-comps.ts` to import and apply assigned layout dynamically per page

**Checkpoint**: Multi-page brochures with arbitrary route depth and custom layouts generate deterministically.

---

## Phase 5: User Story 3 - Automatic Navigation Generation (Priority: P3)

**Goal**: Automatically construct Header and Footer components with accurate page links, external URLs, and hierarchy from `spec.navigation`.

**Independent Test**: Provide SiteSpec with `primaryHeader` and `footer` menus; verify `src/components/navigation/Header.astro` and `Footer.astro` render correct links and labels matching generated routes.

### Tests for User Story 3
- [x] T021 [P] [US3] Create unit test for navigation resolution and `pageId`-to-URL mapping in `tests/unit/nav-resolver.test.ts`

### Implementation for User Story 3
- [x] T022 [US3] Implement navigation resolver in `packages/astro-generator/src/pipeline/04-resolve-nav.ts` mapping menu items, resolving `pageId`s to canonical URLs, and formatting footer columns
- [x] T023 [P] [US3] Implement accessible `Header.astro` template with responsive nav and active route states in `packages/astro-generator/src/templates/components/Header.astro.template`
- [x] T024 [P] [US3] Implement accessible `Footer.astro` template with multi-column links and copyright notice in `packages/astro-generator/src/templates/components/Footer.astro.template`
- [x] T025 [US3] Integrate Header and Footer components into `DefaultLayout.astro.template` and `ContentLayout.astro.template` passing resolved navigation data

**Checkpoint**: Generated sites feature complete, working navigation menus matching the specification's information architecture.

---

## Phase 6: User Story 4 - Component Registry & Static Section Binding (Priority: P4)

**Goal**: Provide approved, production-ready Astro component implementations for canonical v1 component types and bind page sections to them deterministically.

**Independent Test**: Assign `hero-banner`, `feature-grid`, `testimonial-showcase`, `faq-accordion`, and `cta-banner` to pages; verify generated Astro pages import and render registry components with props.

### Tests for User Story 4
- [x] T026 [P] [US4] Create unit test verifying component registry lookup and prop validation in `tests/unit/component-registry.test.ts`

### Implementation for User Story 4
- [x] T027 [US4] Implement Component Registry registry lookup and type definitions in `packages/astro-generator/src/registry/index.ts` and `packages/astro-generator/src/registry/types.ts`
- [x] T028 [P] [US4] Implement `Hero.astro` template in `packages/astro-generator/src/registry/templates/Hero.astro` per `component-registry-contract.md`
- [x] T029 [P] [US4] Implement `FeatureGrid.astro` template in `packages/astro-generator/src/registry/templates/FeatureGrid.astro`
- [x] T030 [P] [US4] Implement `SplitContent.astro` template in `packages/astro-generator/src/registry/templates/SplitContent.astro`
- [x] T031 [P] [US4] Implement `Stats.astro` template in `packages/astro-generator/src/registry/templates/Stats.astro`
- [x] T032 [P] [US4] Implement `Testimonials.astro` template in `packages/astro-generator/src/registry/templates/Testimonials.astro`
- [x] T033 [P] [US4] Implement `FAQ.astro` template in `packages/astro-generator/src/registry/templates/FAQ.astro`
- [x] T034 [P] [US4] Implement `CTA.astro` template in `packages/astro-generator/src/registry/templates/CTA.astro`
- [x] T035 [P] [US4] Implement `ContactForm.astro` template in `packages/astro-generator/src/registry/templates/ContactForm.astro`
- [x] T036 [P] [US4] Implement `RichText.astro` template in `packages/astro-generator/src/registry/templates/RichText.astro`
- [x] T037 [US4] Implement section composer in `packages/astro-generator/src/pipeline/06-resolve-comps.ts` binding section `props` and static `seedEntries` to registry components
- [x] T038 [US4] Copy/emit active registry components into `src/components/registry/` of the generated Astro site in `packages/astro-generator/src/pipeline/07-emit-files.ts`

**Checkpoint**: Approved component registry is active. Pages render rich, structured, accessible sections without any AI code hallucination.

---

## Phase 7: User Story 5 - Design Token Compilation & Styling (Priority: P5)

**Goal**: Transform `designSystem` tokens into CSS custom properties so the generated site looks intentional and reflects brand styling.

**Independent Test**: Generate a site with custom palette and typography tokens; verify `src/styles/tokens.css` contains valid CSS custom properties and components reference them.

### Tests for User Story 5
- [x] T039 [P] [US5] Create unit test for token-to-CSS compilation in `tests/unit/token-resolver.test.ts`

### Implementation for User Story 5
- [x] T040 [US5] Implement design token compiler in `packages/astro-generator/src/pipeline/02-resolve-tokens.ts` mapping palette colors, semantic colors, typography scales, spacing units, radii, and shadows to CSS variables
- [x] T041 [P] [US5] Implement global base stylesheet template in `packages/astro-generator/src/templates/styles/global.css.template` importing `reset.css` and `tokens.css`
- [x] T042 [US5] Ensure all registry component templates (`Hero`, `FeatureGrid`, `CTA`, etc.) utilize CSS custom properties (`var(--color-*)`, `var(--font-*)`, `var(--space-*)`)
- [x] T043 [US5] Emit `src/styles/tokens.css` and `src/styles/global.css` into generated project and import them in `DefaultLayout.astro`

**Checkpoint**: Generated websites have cohesive, polished design token styling driven 100% from SiteSpec.

---

## Phase 8: User Story 6 - Page Metadata & SEO Tag Generation (Priority: P6)

**Goal**: Emit `<BaseHead />` component with page-specific titles, meta descriptions, canonical URLs, and Open Graph tags.

**Independent Test**: Verify generated HTML `<head>` contains accurate `<title>`, `<meta name="description">`, and canonical `<link>` matching page and site SEO rules.

### Implementation for User Story 6
- [x] T044 [P] [US6] Create reusable `BaseHead.astro.template` in `packages/astro-generator/src/templates/components/BaseHead.astro.template`
- [x] T045 [US6] Implement SEO metadata resolution in `packages/astro-generator/src/pipeline/03-resolve-routes.ts` interpolating page titles with site name and falling back to global defaults
- [x] T046 [US6] Inject `BaseHead` into all layout templates (`DefaultLayout`, `LandingLayout`, `ContentLayout`) passing resolved SEO props

**Checkpoint**: All generated pages include complete, standards-compliant SEO metadata.

---

## Phase 9: User Story 7 - Idempotent Regeneration & CLI Integration (Priority: P7)

**Goal**: Provide safe, idempotent regeneration (`sync` mode removing stale files) and expose generation via the `sitespec` CLI executable.

**Independent Test**: Modify SiteSpec (add a page, remove a page), re-run generator via CLI; verify added page is created, removed page is deleted, and exit code is 0.

### Tests for User Story 7
- [x] T047 [P] [US7] Create integration test verifying idempotent regeneration and orphan file cleanup in `tests/integration/regeneration-sync.test.ts`
- [x] T048 [P] [US7] Create CLI integration test in `tests/integration/cli-generate.test.ts` testing `sitespec generate <file> --target astro`

### Implementation for User Story 7
- [x] T049 [US7] Implement orphan file detection and removal using `.sitespec-manifest.json` in `packages/astro-generator/src/pipeline/07-emit-files.ts`
- [x] T050 [US7] Add `generate` command to CLI in `src/cli/sitespec.ts` matching `specs/003-astro-generator/contracts/cli-contract.md`
- [x] T051 [US7] Export public package entrypoints and build scripts in `packages/astro-generator/package.json`

**Checkpoint**: CLI command `sitespec generate` works end-to-end with clean sync and manifest tracking.

---

## Phase 10: Polish & Full Golden Verification

**Purpose**: Execute end-to-end golden build test against canonical example and document usage.

- [x] T052 Implement full golden end-to-end test in `tests/golden/veridian-peak-build.test.ts` generating the complete `veridian-peak-advisory.sitespec.yaml` and running `astro build`
- [x] T053 [P] Add README documentation in `packages/astro-generator/README.md` detailing programmatic and CLI usage
- [x] T054 Run end-to-end quickstart validation per `specs/003-astro-generator/quickstart.md` and verify all tests pass

---

## Dependencies & Execution Order

```mermaid
flowchart TD
    Setup["Phase 1: Setup (T001-T004)"] --> Foundation["Phase 2: Scaffolding Foundation (T005-T008)"]
    Foundation --> US1["Phase 3: US1 - Home Page MVP Build (T009-T014)"]
    US1 --> US2["Phase 4: US2 - Multi-Page Routing (T015-T020)"]
    US2 --> US3["Phase 5: US3 - Navigation (T021-T025)"]
    US3 --> US4["Phase 6: US4 - Component Registry (T026-T038)"]
    US4 --> US5["Phase 7: US5 - Design Tokens (T039-T043)"]
    US5 --> US6["Phase 8: US6 - Metadata & SEO (T044-T046)"]
    US6 --> US7["Phase 9: US7 - Regeneration & CLI (T047-T051)"]
    US7 --> Polish["Phase 10: Polish & Golden Build (T052-T054)"]
```

### Parallel Opportunities Per Phase
- **Phase 1**: T003 in parallel with T001/T002.
- **Phase 2**: T006 in parallel with T005.
- **Phase 3**: T009 in parallel with T010/T011.
- **Phase 4**: T015 and T018 in parallel with T017.
- **Phase 5**: T021, T023, and T024 in parallel.
- **Phase 6**: Registry templates T028 through T036 can all be authored in parallel!
- **Phase 7**: T039 and T041 in parallel with T040.
- **Phase 8**: T044 in parallel with T045.
- **Phase 9**: T047 and T048 in parallel with T049.

---

## Implementation Strategy & Incremental Delivery

1. **Milestone 1 (MVP)**: Complete Phases 1, 2, and 3. Prove that a SiteSpec can generate an Astro Home Page and run `npm run build` with exit code 0.
2. **Milestone 2 (Multi-Page & Navigation)**: Complete Phases 4 and 5. Prove multi-page routing and navigation hierarchy.
3. **Milestone 3 (Components & Tokens)**: Complete Phases 6 and 7. Prove intentional aesthetic styling and approved component rendering without wireframes.
4. **Milestone 4 (Full Platform Proof)**: Complete Phases 8, 9, and 10. Prove end-to-end CLI generation, idempotency, and full golden test build on `veridian-peak-advisory.sitespec.yaml`.
