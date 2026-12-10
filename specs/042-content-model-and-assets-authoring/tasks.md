# Tasks: Content Model & Brand Assets Authoring in Studio

**Feature**: `042-content-model-and-assets-authoring` | **Plan**: [plan.md](./plan.md)

## Phase 1: Project Read Model
- [x] T001 Extend `src/studio/project-model.ts` with `assets` Build-stage placeholder check, `contentModel` view (types, fields, seed entries), `assets` view (with `referencedBy` usage tracking), and `assetBindings`

## Phase 2: Validated Backend Actions & Routes
- [x] T002 Implement Content Model actions (`addContentType`, `removeContentType`, `addContentField`, `removeContentField`, `upsertSeedEntry`, `removeSeedEntry`) in `src/studio/project-actions.ts` via `SpecEditor`
- [x] T003 Implement Asset actions (`upsertAsset`, `removeAsset`, `setAssetBinding`) in `src/studio/project-actions.ts` via `SpecEditor` with in-use protection
- [x] T004 Wire `/api/studio/project/content-types/*`, `/api/studio/project/seed-entries/*`, and `/api/studio/project/assets/*` routes in `src/studio/project-routes.ts`

## Phase 3: Studio Build-Stage UI
- [x] T005 Render **Content collections & entries** editor card (`[data-section="content-model"]`) on Stage 5 (**Build**) in `src/studio/project-panel.client.js` with `TODO:` auto-clear and zero `innerHTML`
- [x] T006 Render **Brand & media assets** editor card (`[data-section="assets"]`) and brand slot pickers on Stage 5 (**Build**) in `src/studio/project-panel.client.js`, resetting all new drafts in `resetAndRefresh()`

## Phase 4: Tests & Verification
- [x] T007 Add HTTP API tests in `tests/studio/studio-project.test.ts` covering content types, fields, seed entries, assets, bindings, in-use protection, ETag conflict, and approval revocation
- [x] T008 Add panel tests in `tests/studio/studio-project-panel.test.ts` covering Build-stage Content Model & Assets UI and `markupWrites === []`
- [x] T009 Add Playwright browser E2E coverage in `tests/e2e-browser/studio-project.spec.ts` for authoring a content collection/entry and updating brand asset alt text
- [x] T010 Run full quality gates (`pnpm typecheck`, `pnpm build`, `pnpm --dir packages/create-sitespec build`, `pnpm validate:example`, `pnpm test`, `pnpm test:browser`) and clean test artifacts
