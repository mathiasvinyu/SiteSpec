# Tasks: Novice-First Studio UI Rework & Top-Level Project Creation

**Feature**: `040-novice-studio-ui-rework` | **Plan**: [plan.md](./plan.md)

## Phase 1: Backend Multi-Project Creation & Discovery
- [x] T001 Add `POST /api/studio/projects/create` and deduplicated sibling-aware `discoverProjects()` in `src/studio/server.ts`

## Phase 2: Uncluttered Studio Shell & Top-Level `+ New Project`
- [x] T002 Rework Studio `<header>` in `src/studio/server.ts` to promote a persistent primary `+ New Project` button beside the Project Switcher and tuck developer tools (`Web/CMS` ports, `Open CMS Admin`, `Logs`) into a collapsible **Dev Tools** menu
- [x] T003 Add the **Create New Project** modal (`#new-project-modal`) with live folder slug derivation, inline error handling, and workspace switching
- [x] T004 Fix `switchProject()` to call `window.SiteSpecProject.resetAndRefresh()` so switching projects updates the 7-stage Project screen cleanly

## Phase 3: Guided Novice-First 7-Stage Workspace (`src/studio/project-panel.client.js`)
- [x] T005 Add `resetAndRefresh()`, overall 7-stage progress bar, numbered stage rail (`1. Brief` – `7. Publish`), and plain-English stage helper banners
- [x] T006 Add synchronized visual `<input type="color">` swatches alongside Design semantic colour hex inputs
- [x] T007 Add bottom **← Previous stage** / **Continue to [Next Stage] →** footer navigation and refined novice-friendly CSS polish (zero `innerHTML`)

## Phase 4: Tests & Full Verification
- [x] T008 Add HTTP API tests in `tests/studio/studio-project.test.ts` for `POST /api/studio/projects/create` (happy path, duplicate folder refusal, path traversal safety)
- [x] T009 Add panel tests in `tests/studio/studio-project-panel.test.ts` for stage progress, stage footer navigation, Design colour pickers, `resetAndRefresh()`, and `markupWrites === []`
- [x] T010 Add Playwright real-browser E2E test in `tests/e2e-browser/studio-project.spec.ts` for top-level `+ New Project` modal creation, project switching with live refresh, stage navigation, and Dev Tools menu
- [x] T011 Run full verification (`pnpm typecheck`, `pnpm build`, `pnpm --dir packages/create-sitespec build`, `pnpm validate:example`, `pnpm test`, `pnpm test:browser`) and clean test side-effect artifacts
