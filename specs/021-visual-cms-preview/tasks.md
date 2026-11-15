# Tasks: Visual CMS Live Preview & Draft Mode

**Input**: Design documents from `/specs/021-visual-cms-preview/`
**Prerequisites**: plan.md, spec.md, research.md, data-model.md, contracts/

## Format: `[ID] [P?] [Story] Description`

- **[P]**: Can run in parallel (different files, no dependencies)
- **[Story]**: Which user story this task belongs to (US1: Payload Split-Screen Preview, US2: Astro Draft Mode Endpoint, US3: Responsive Breakpoints)

---

## Phase 1: Setup (Shared Infrastructure)

**Purpose**: Set up preview contracts and export them from the framework

- [x] T001 [P] Create live preview configuration interfaces in `packages/adapter-framework/src/preview/types.ts`
- [x] T002 Export preview types from `packages/adapter-framework/src/index.ts`
- [x] T003 Recompile `@sitespec/adapter-framework` (`./node_modules/.bin/tsc -p packages/adapter-framework/tsconfig.json`)

---

## Phase 2: Foundational (Blocking Prerequisites)

**Purpose**: Core preview generation in `@sitespec/payload-adapter` and `@sitespec/astro-generator`

- [x] T004 Implement `generateLivePreviewConfig` in `packages/payload-adapter/src/generators/config.ts` supporting collection resolvers and responsive breakpoints
- [x] T005 Implement Astro preview API generators `generatePreviewEndpoint` and `generateExitPreviewEndpoint` in `packages/astro-generator/src/generators/preview-api.ts`
- [x] T006 Unit test preview API generation in `packages/astro-generator/tests/preview-api.test.ts`

**Checkpoint**: Core live preview generation engines are ready.

---

## Phase 3: User Story 1 - Real-Time Side-by-Side Payload Preview (Priority: P1) 🎯 MVP

**Goal**: When viewing a routable collection (Service, Case Study) in Payload CMS, a "Live Preview" action loads the Astro page in a split-screen iframe.

**Independent Test**: Open a Service in Payload Admin, toggle "Live Preview", and verify the right-hand drawer renders `http://localhost:4321/services/[slug]`.

### Tests for User Story 1
- [x] T007 [P] [US1] Add unit test asserting `admin.livePreview` emission in `packages/payload-adapter/tests/live-preview.test.ts`

### Implementation for User Story 1
- [x] T008 [US1] Update `generatePayloadConfig` in `packages/payload-adapter/src/generators/config.ts` to output `admin.livePreview` with routable collection slugs
- [x] T009 [US1] Update `PayloadAdapter.generate()` in `packages/payload-adapter/src/adapter.ts` to pass routable collection slugs to config generator
- [x] T010 [US1] Compile and verify `@sitespec/payload-adapter` (`./node_modules/.bin/tsc -p packages/payload-adapter/tsconfig.json`)

**Checkpoint**: Split-screen live preview iframe is available in Payload CMS.

---

## Phase 4: User Story 2 - Astro Draft Mode Endpoint & Preview Cookies (Priority: P2)

**Goal**: Provide secure `/api/preview` and `/api/exit-preview` endpoints in Astro setting `__sitespec_preview` cookies.

**Independent Test**: Call `/api/preview?secret=sitespec-preview-secret&collection=service&slug=thermal-energy-optimization` and verify it sets the preview cookie and redirects to `/services/thermal-energy-optimization`.

### Tests for User Story 2
- [x] T011 [P] [US2] Unit test preview authentication & redirect behavior in `packages/astro-generator/tests/preview-api.test.ts`

### Implementation for User Story 2
- [x] T012 [P] [US2] Wire `src/pages/api/preview.ts` and `src/pages/api/exit-preview.ts` into `AstroGenerator.generate()` in `packages/astro-generator/src/generator.ts`
- [x] T013 [US2] Ensure Astro layouts and headers do not block iframe embedding from `http://localhost:3000`

**Checkpoint**: Secure preview mode endpoints and cookies are active in Astro.

---

## Phase 5: User Story 3 - Responsive Breakpoint Controls (Priority: P3)

**Goal**: Enable Mobile (375px), Tablet (768px), and Desktop (1280px) viewport toggling in the CMS preview bar.

**Independent Test**: In Payload Live Preview toolbar, toggle viewport buttons and verify iframe dimensions adjust dynamically.

### Implementation for User Story 3
- [x] T014 [US3] Verify breakpoint array definitions in `generatePayloadConfig`:
  - Mobile: `375 x 667`
  - Tablet: `768 x 1024`
  - Desktop: `1280 x 800`

**Checkpoint**: Viewport switcher controls operate smoothly.

---

## Phase 6: Polish & Verification

**Purpose**: Update live demo instance (`my-headless-corp`), update documentation, and verify full workspace test suite.

- [x] T015 Synchronize live preview configuration into `my-headless-corp/apps/cms` and preview API routes into `my-headless-corp/apps/web`
- [x] T016 Run complete test suite across workspace (`pnpm test`) to guarantee 100% green tests with zero regressions
- [x] T017 Update `specs/021-visual-cms-preview/quickstart.md` with live verification steps
