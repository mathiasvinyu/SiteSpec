# Tasks: Exhaustive 7-Stage Authoring & Interactive Structure Builder

**Feature**: `039-exhaustive-stage-authoring` | **Plan**: [plan.md](./plan.md)

## Phase 1: Canonical Section Catalog & Model Enrichment
- [x] T001 Create `src/studio/section-catalog.ts` with static-safe canonical section catalog, `buildSectionInstance`, and `getRepeatableListSpecs`
- [x] T002 Extend `src/studio/project-model.ts` with `brief`, extended `design` direction fields, `pages[].isHome`/`inPrimaryNav`, `sectionCatalog`, `reviewSummary`, and `SectionLocation` `ctaFields` + `repeatableLists`

## Phase 2: Validated Structural Backend Actions & Routes
- [x] T003 Add `addPage`, `removePage`, `setPagePrimaryNav`, and `addSectionToPage` to `src/studio/project-actions.ts` (exclusively via `SpecEditor` with ETag & approval-revocation protection)
- [x] T004 Wire `/api/studio/project/pages/add`, `/api/studio/project/pages/remove`, `/api/studio/project/pages/nav`, and `/api/studio/project/sections/add` in `src/studio/project-routes.ts`

## Phase 3: Exhaustive 7-Stage Studio UI (`src/studio/project-panel.client.js`)
- [x] T005 Add shared `postAction` helper (matching `edit`'s ETag conflict reload and approval-revocation confirm flow) and structured Brief editors (Site/Business profile, Audiences CRUD, Goals CRUD)
- [x] T006 Add manual Research Sources & Findings CRUD cards above the BYOK Research Assistant
- [x] T007 Add interactive Structure Sitemap & Section Builder (Add Page, page metadata edit, reorder, nav toggle, remove page, Audience/Goal/Finding traceability toggle chips, per-page section catalog Add/Edit/Reorder/Remove)
- [x] T008 Expand Design stage with Brand personality, visual density, surface style, and corner style controls
- [x] T009 Upgrade Section Editor & Build outline with CTA target-page `<select>` pickers (`data-cta-field`) and repeatable list `+ Add item` / `Remove` actions
- [x] T010 Add Review & Approve Traceability & Readiness Summary card

## Phase 4: Tests & Full Verification
- [x] T011 Add unit tests in `tests/studio/section-catalog.test.ts` validating all catalog components and repeatable item templates against `validateSiteSpec`
- [x] T012 Add API tests in `tests/studio/studio-project.test.ts` for page/nav/section structural actions, duplicate path refusal, home protection, ETag conflict, and approval revocation
- [x] T013 Add panel tests in `tests/studio/studio-project-panel.test.ts` covering all 7 stage editors and verifying `markupWrites === []`
- [x] T014 Add real-browser Playwright E2E test in `tests/e2e-browser/studio-project.spec.ts` walking a blank project across all 7 stages with zero raw YAML edits
- [x] T015 Run full verification (`pnpm typecheck`, `pnpm build`, `pnpm --dir packages/create-sitespec build`, `pnpm validate:example`, `pnpm test`, `pnpm test:browser`) and clean test side-effect artifacts
