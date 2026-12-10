# Tasks: End-to-End 7-Stage Dogfooding Pass & Zero-Gap Studio Authoring

**Feature**: `044-end-to-end-dogfooding-pass` | **Plan**: [plan.md](./plan.md)

## Phase 1: Project Model Enrichment
- [x] T001 Extend `BriefView`, `ResearchView`, and `ReviewSummary` in `src/studio/project-model.ts` with metadata/SEO/brand-voice fields, `participants`, `iaRationale`, per-page `seoTitle`/`seoDescription`, and open validation diagnostics (and move `iaRationale` check to Stage 3 Structure)

## Phase 2: Zero-Gap Stage UI Fixes
- [x] T002 Add author, project description, default SEO description, brand voice tone, and writing style guidelines to Brief profile editor in `src/studio/project-panel.client.js` (with `clearTodoOnFocus`)
- [x] T003 Add `participants` field to Research Source cards and add **Information architecture rationale (`iaRationale`)** card on Stage 3 (**Structure**)
- [x] T004 Add per-page **SEO title & meta description** editor with live `50–160 chars` badge on Stage 5 (**Build**)
- [x] T005 Add open validation diagnostic callouts and inline **Record sign-off** form directly inside Stage 6 (**Review & approve**)

## Phase 3: Full 7-Stage Blank-to-Published Verification
- [x] T006 Add panel test in `tests/studio/studio-project-panel.test.ts` verifying zero-gap editors and `markupWrites === []`
- [x] T007 Add full blank-to-published Chromium Playwright E2E test in `tests/e2e-browser/studio-project.spec.ts` walking Stages 1→7 with zero raw YAML edits to `7 of 7` Approved & Published
- [x] T008 Run full quality gates (`pnpm typecheck`, `pnpm build`, `pnpm --dir packages/create-sitespec build`, `pnpm validate:example`, `pnpm test`, `pnpm test:browser`)
