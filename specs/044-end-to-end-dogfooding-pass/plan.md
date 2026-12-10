# Implementation Plan: End-to-End 7-Stage Dogfooding Pass & Zero-Gap Studio Authoring

**Branch**: `044-end-to-end-dogfooding-pass` | **Date**: 2026-12-10 | **Spec**: [spec.md](./spec.md)

## Constitution Check (`v1.1.0`)

- **Principle XVI (Stage-Exhaustive 7-Stage Workflow)**: PASS — Every single starter `TODO:` placeholder and validation warning now maps to an explicit, plain-English editor in its owning stage.
- **Principle XVIII (Novice-First Studio Clarity & Single Validated `SpecEditor` Path)**: PASS — All new inputs route through `SpecEditor` (`edit(...)`) with `TODO:` auto-clear on focus and zero raw markup writes (`markupWrites === []`).

## Implementation Slices

1. **Read Model Enrichment (`src/studio/project-model.ts`)**:
   - Extend `BriefView` with `authorName`, `projectDescription`, `defaultSeoDescription`, `brandVoiceTone`, `brandVoiceGuidelines`.
   - Extend `ResearchView` with `iaRationale`, `sources[].participants`, `pages[].seoTitle`, `pages[].seoDescription`.
   - Extend `ReviewSummary` with `diagnostics` (list of open validation error/warning messages).
2. **Zero-Gap Stage Editors (`src/studio/project-panel.client.js`)**:
   - Brief: add author, project description, default SEO description, brand voice tone, and writing guidelines inputs (all with `clearTodoOnFocus`).
   - Research: add `participants` input to source cards (and new source form).
   - Structure: add **Information architecture rationale** card (`[data-section="ia-rationale"]`).
   - Build: add per-page **SEO title & meta description** editor rows with live `50–160 chars` pill inside **Pages & sections**.
   - Review: render open error/warning diagnostic list + inline **Record sign-off** controls directly inside Stage 6.
   - Reset any new draft keys in `resetAndRefresh()`.
3. **Full Blank-to-Published Dogfooding E2E Test & Verification**:
   - Add a comprehensive real-browser Playwright test in `tests/e2e-browser/studio-project.spec.ts` walking a fresh `"Ninas Eatery"` blank project from `0 of 7` to `7 of 7` Approved & Published purely through the stage editors, verifying generated `site/src/pages/index.astro`, `site/src/data/navigation.json`, and `site/src/styles/tokens.css`.
   - Run full gates: `pnpm typecheck`, `pnpm build`, `pnpm --dir packages/create-sitespec build`, `pnpm validate:example`, `pnpm test`, `pnpm test:browser`.
