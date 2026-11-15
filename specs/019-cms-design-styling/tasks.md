# Tasks: Automated CMS Design System & Admin Styling Synchronization

**Input**: Design documents from `/specs/019-cms-design-styling/`
**Prerequisites**: plan.md, spec.md, research.md, data-model.md, contracts/

## Format: `[ID] [P?] [Story] Description`

- **[P]**: Can run in parallel (different files, no dependencies)
- **[Story]**: Which user story this task belongs to (US1: Payload CMS Admin, US2: Theme Token Projection & Contrast, US3: Framework Theming Compiler)

---

## Phase 1: Setup (Shared Infrastructure)

**Purpose**: Set up theme types and directories for the CMS styling subsystem

- [x] T001 [P] Create TypeScript theme contract interfaces in `packages/adapter-framework/src/theme/types.ts`
- [x] T002 [P] Create Payload styling generator module skeleton in `packages/payload-adapter/src/generators/styling.ts`
- [x] T003 Export theme modules from `packages/adapter-framework/src/index.ts`

---

## Phase 2: Foundational (Blocking Prerequisites)

**Purpose**: Core contrast calculation and CMSThemeCompiler in `@sitespec/adapter-framework` that all adapter implementations depend on

- [x] T004 Implement luminance and WCAG AA contrast calculation utility in `packages/adapter-framework/src/theme/contrast.ts`
- [x] T005 Implement `CMSThemeCompiler` in `packages/adapter-framework/src/theme/cms-theme-compiler.ts` resolving canonical `SiteSpecV1` tokens to `CMSThemeConfig`
- [x] T006 Unit test `CMSThemeCompiler` token mapping and contrast calculation in `packages/adapter-framework/tests/cms-theme-compiler.test.ts`
- [x] T007 Build and compile `packages/adapter-framework` (`pnpm --filter @sitespec/adapter-framework build`)

**Checkpoint**: Foundation ready - adapter styling and theme compilation can be generated.

---

## Phase 3: User Story 1 - Brand-Cohesive Payload CMS Admin Interface (Priority: P1) 🎯 MVP

**Goal**: When a headless website instance is spun up, Payload CMS admin is fully branded with custom SCSS design tokens, brand logo, brand icon, and page metadata.

**Independent Test**: Generate a Payload CMS app via `@sitespec/payload-adapter` or spin orchestrator and verify that `custom.scss`, `BrandLogo.tsx`, `BrandIcon.tsx`, `layout.tsx` (importing custom.scss), and `payload.config.ts` (configured with admin graphics and meta) are generated and valid.

### Tests for User Story 1
- [x] T008 [P] [US1] Add unit test asserting `custom.scss`, `BrandLogo.tsx`, and `BrandIcon.tsx` emission in `packages/payload-adapter/tests/app-scaffolding.test.ts`
- [x] T009 [P] [US1] Add unit test asserting `payload.config.ts` includes `admin.components.graphics.Logo`, `Icon`, and `admin.meta.titleSuffix` in `packages/payload-adapter/tests/app-scaffolding.test.ts`

### Implementation for User Story 1
- [x] T010 [P] [US1] Implement `generateCustomScss` in `packages/payload-adapter/src/generators/styling.ts` emitting CSS custom properties (`--theme-elevation-500`, `--theme-primary`, `--theme-text-color`) for light and dark themes
- [x] T011 [P] [US1] Implement `generateBrandLogo` and `generateBrandIcon` in `packages/payload-adapter/src/generators/styling.ts` emitting React SVG/monogram components
- [x] T012 [US1] Update `generateAdminLayout` in `packages/payload-adapter/src/generators/app-files.ts` to import `./custom.scss`
- [x] T013 [US1] Update `generatePayloadConfig` in `packages/payload-adapter/src/generators/config.ts` to configure `admin.components.graphics.Logo`, `admin.components.graphics.Icon`, and `admin.meta.titleSuffix`
- [x] T014 [US1] Update `PayloadAdapter.generate` in `packages/payload-adapter/src/adapter.ts` to write `custom.scss`, `BrandLogo.tsx`, and `BrandIcon.tsx` into `src/app/(payload)/`
- [x] T015 [US1] Compile and verify `@sitespec/payload-adapter` (`pnpm --filter @sitespec/payload-adapter build`) and run test suite

**Checkpoint**: Payload CMS admin interface is fully branded upon generation.

---

## Phase 4: User Story 2 - Automated Typography & Theme Token Projection (Priority: P2)

**Goal**: Ensure changes to canonical `designSystem.tokens` (fonts, dark mode elevation, action colors) deterministically project into the generated CMS stylesheets with WCAG AA compliance.

**Independent Test**: Test with diverse brand color inputs (bright yellow `#FACC15`, dark navy `#0F172A`, emerald `#059669`) and verify high contrast button text (`#0f172a` vs `#ffffff`) is deterministically produced in `custom.scss`.

### Tests for User Story 2
- [x] T016 [P] [US2] Add unit test verifying WCAG AA contrast text color assignment on light/dark backgrounds in `packages/payload-adapter/tests/app-scaffolding.test.ts`

### Implementation for User Story 2
- [x] T017 [US2] Enhance `generateCustomScss` to support font family definitions (`designSystem.typography.headingFont`) and dark mode elevation overrides
- [x] T018 [US2] Ensure deterministic output formatting for all emitted CSS/SCSS variables

**Checkpoint**: CMS stylesheets deterministically adapt to any color palette with guaranteed readability.

---

## Phase 5: User Story 3 - Extensible CMS Theming Architecture for Sanity & WordPress (Priority: P3)

**Goal**: Ensure `CMSThemeCompiler` in `@sitespec/adapter-framework` provides a unified multi-CMS theme generation contract supporting Sanity and WordPress adapters.

**Independent Test**: Execute `CMSThemeCompiler.compile(spec, 'sanity')` and `CMSThemeCompiler.compile(spec, 'wordpress')` and verify each returns standard `CMSThemeArtifacts`.

### Implementation for User Story 3
- [x] T019 [P] [US3] Add target compilers for `'sanity'` and `'wordpress'` in `packages/adapter-framework/src/theme/cms-theme-compiler.ts`
- [x] T020 [P] [US3] Add unit test in `packages/adapter-framework/tests/cms-theme-compiler.test.ts` verifying multi-target theme compilation

---

## Phase 6: Polish & Verification

**Purpose**: Update live demo instance (`my-headless-corp`), update documentation, and verify full workspace test suite.

- [x] T021 Synchronize generated styling files (`custom.scss`, `BrandLogo.tsx`, `BrandIcon.tsx`, and updated `payload.config.ts`, `layout.tsx`) into `my-headless-corp/apps/cms`
- [x] T022 Run complete test suite across workspace (`pnpm test`) to guarantee 100% green tests with zero regressions
- [x] T023 Update `specs/019-cms-design-styling/quickstart.md` with instructions on testing and verifying CMS styling live
