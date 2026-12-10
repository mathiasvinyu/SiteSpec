# Implementation Plan: Exhaustive 7-Stage Authoring & Interactive Structure Builder

**Branch**: `039-exhaustive-stage-authoring` | **Date**: 2026-12-10 | **Spec**: [spec.md](./spec.md)

## Summary

Exhaust all 7 stages (**Brief → Research → Structure → Design → Build → Review & Approve → Publish**) inside SiteSpec Studio so a user starting from the blank `research-first` starter can author rich domain artefacts—audiences, goals, manual research sources & findings, an interactive multi-page sitemap with traceability linking and canonical per-page section plans, full visual design direction, repeating section list items & CTA target page pickers, and an auditable review readiness summary—using zero manual YAML edits and zero pre-made industry templates.

## Technical Context

- **Language / Runtime**: TypeScript (ESM, NodeNext) backend + vanilla ES5-compatible browser script (`src/studio/project-panel.client.js`)
- **Primary Dependencies**: `yaml` (CST-preserving `YAML.parseDocument`), `zod` (strict canonical schemas), `vitest`, `@playwright/test`
- **Storage**: Single canonical `sitespec.yaml` on disk per project workspace, mutated exclusively via `SpecEditor`
- **Testing**: Vitest unit/API/stand-in-DOM panel suites (`pnpm test`) + Playwright real Chromium E2E (`pnpm test:browser`)
- **Key Invariants**:
  1. `project-panel.client.js` MUST NEVER write to `innerHTML`, `outerHTML`, or `insertAdjacentHTML` (enforced by `markupWrites` assertion in `tests/studio/studio-project-panel.test.ts`).
  2. `project-panel.client.js` MUST use only DOM operations supported by both real browsers and the `El` shim in `studio-project-panel.test.ts` (avoid `querySelector`, `classList`, `closest`; use `el()`, `attrs`, `className`, `value`, `disabled`, `selected`, `addEventListener`, toggle buttons with `aria-pressed`).
  3. Existing `data-section-field` contract excludes `targetPageId` references; CTA target page dropdowns use `data-cta-field` so existing tests remain intact.
  4. `pnpm build` copies `src/studio/project-panel.client.js` into `dist/cli/project-panel.client.js` and must run before Playwright E2E tests.

## Constitution Check (`v1.1.0`)

| Principle / Constraint | Compliance |
|---|---|
| **Principle XVI (Exhaustive 7-Stage Authoring)** | Every stage receives dedicated structured authoring controls that produce canonical schema artefacts; Structure actively shapes sitemap + per-page sections + traceability. |
| **Principle XVII (Zero Pre-Made Templates & Hardcoded Processes)** | Canonical section catalog uses only the schema's closed `CANONICAL_COMPONENT_TYPES` with neutral structural slots—zero industry archetypes or canned domain copy. |
| **Principle XVIII (Novice-First Clarity & SpecEditor Single-Write Gate)** | All new routes (`pages/add`, `pages/remove`, `pages/nav`, `sections/add`) and all UI editors mutate `sitespec.yaml` exclusively via `SpecEditor`, preserving YAML comments, re-stamping `contentHash`, checking `ifMatch` ETags, and requiring confirmation before revoking approval. |
| **Scope Boundary vs. `040`** | Top-level Studio shell redesign and persistent `+ New Project` header chrome remain cleanly scoped to `040-novice-studio-ui-rework`. |

## Architecture & Component Design

### 1. Canonical Section Catalog (`src/studio/section-catalog.ts`)
- Exports `SECTION_CATALOG`: curated entries derived from `CANONICAL_COMPONENT_TYPES` that can be added safely onto any static page (`hero-banner`, `page-header`, `feature-grid`, `split-content`, `stats-band`, `process-steps`, `trust-badges`, `cta-banner`, `faq-accordion`, `rich-text-block`, `pricing-table`, `comparison-matrix`, plus `form-section` when `spec.forms` has a form).
- Exports `buildSectionInstance(componentType, options)`: constructs a strictly schema-valid `ComponentInstance` with:
  - unique kebab-case `id` (`sec-<pageSlug>-<typeSlug>[-N]`)
  - valid `intent`, `variant: "default"`, `region` (resolved against the page's template regions, defaulting to `main` / `hero` / `beforeFooter`)
  - valid `emptyState: "renderStaticPropsOnly"`
  - neutral starter `props` whose CTA `targetPageId` points to an existing page in `spec.pages` (preferring `page-contact`, falling back to home page)
  - optional `dataBindings.form` when `componentType === "form-section"` and a form exists in `spec.forms`
- Exports `getRepeatableListSpecs(componentType, props, defaultTargetPageId)`: describes each repeatable array inside a section's `props` (`items`, `steps`, `tiers`, `badgeItems`, `rows`) with its `path`, human `label`, `minItems`, and neutral `createItem()` template so Build/click-to-edit can safely add/remove list items.

### 2. Extended Project Model (`src/studio/project-model.ts`)
- Add `BriefView` to `ProjectModel`:
  - `siteName`, `tagline`, `primaryDomain`, `legalName`, `brandName`, `industry`, `summary`, `valueProposition`, `primaryEmail`
- Extend `DesignView`:
  - Add `personality: string[]`, `visualDensity`, `surfaceStyle`, `cornerStyle`
- Extend `ResearchView.pages[]`:
  - Add `isHome: boolean`, `inPrimaryNav: boolean`
- Add `structure` / catalog metadata to `ProjectModel`:
  - `sectionCatalog`: lightweight `{ type, label, description }[]` list for Structure's "Add section" selector
  - `reviewSummary`: counts of audiences (total & served), goals (total & supported), findings (total & cited), validation error count, validation warning count, placeholder count, and open gap lists for Review & Approve
- Extend `SectionLocation` (`locateSection`):
  - Add `ctaFields: Array<{ path: Array<string | number>; label: string; targetPageId: string }>` for CTA target page pickers
  - Add `repeatableLists: Array<{ path: Array<string | number>; label: string; count: number; minItems: number; itemTemplate: unknown }>` for Build list-item add/remove

### 3. Validated Structural Actions (`src/studio/project-actions.ts` & `src/studio/project-routes.ts`)
All routes accept `ifMatch` and `confirmRevokeApproval`, delegate to `SpecEditor`, and return `{ success: true, ..., project: buildProjectModel(specFile) }`:
- `POST /api/studio/project/pages/add` (`addPage`):
  - Input: `{ title, path, purpose?, rationale?, inPrimaryNav?, audienceIds?, goalIds?, evidenceIds? }`
  - Normalizes `path` (ensuring leading `/`, rejecting `/` or duplicates), generates unique kebab `id` (`page-<slug>`) and `slug`, picks `spec.pageTemplates[0].id`, generates 50–160 char `seo.description`, inserts a valid starter `page-header` section, and optionally appends a `NavigationItem` to the `primaryHeader` navigation.
- `POST /api/studio/project/pages/remove` (`removePage`):
  - Input: `{ pageId }`
  - Refuses removing `isHome` page or the only remaining page (`422` / `400`).
  - Atomically removes the page AND strips any navigation items (including nested children) targeting `pageId`, ensuring `primaryHeader` keeps at least 1 item (falling back to home page link if needed). Any remaining referential links (goals, CTAs, `privacyPageId`) are cleanly caught by `SpecEditor`'s `VAL-REF-002` check.
- `POST /api/studio/project/pages/nav` (`setPagePrimaryNav`):
  - Input: `{ pageId, include: boolean }`
  - Atomically adds or removes the page from `primaryHeader` navigation (protecting `min(1)` items).
- `POST /api/studio/project/sections/add` (`addSectionToPage`):
  - Input: `{ pageId, componentType }`
  - Uses `buildSectionInstance` from `section-catalog.ts` and appends the canonical section to `pages[{ id: pageId }].sections` via `SpecEditor`.

### 4. Exhaustive 7-Stage Studio UI (`src/studio/project-panel.client.js`)
Built 100% with `el(...)` and `textContent` (zero `innerHTML`):
- **Brief stage (`state.selected === 'brief'`)**:
  - **Site & Business Profile** card (Site name, Tagline, Primary domain, Industry, Summary, Value proposition, Contact email)
  - **Target Audiences** card (list with inline edit + remove, plus Add Audience form with name & comma/newline needs)
  - **Site Goals** card (list with inline edit + remove, plus Add Goal form with name, priority `primary`/`secondary`, target page dropdown)
- **Research stage (`state.selected === 'research'`)**:
  - **Research Sources** card (list + edit + remove + Add Source form: title, type, date, notes)
  - **Research Findings** card (list + edit + remove + Add Finding form: statement, confidence, implication, source toggle chips, audience toggle chips)
  - Existing **Research Assistant (BYOK)** card directly underneath
- **Structure stage (`state.selected === 'structure'`)**:
  - **Add Page** form (Title, URL path, Purpose, Rationale, "Show in header navigation" toggle)
  - **Sitemap & Page Section Plans** list: for every page:
    - Page title, path, Home / Nav badges, reorder `↑`/`↓`, Toggle Header Nav, Remove Page (disabled on home)
    - Inline metadata edit (Title, Purpose, Rationale)
    - Interactive traceability toggle chips for **Audiences**, **Goals**, and **Research Findings** (with immediate gap update)
    - Ordered **Sections** list with **Edit**, **↑**, **↓**, **Remove**, plus **Add Section** dropdown (`sectionCatalog`) + **+ Add section** button
- **Design stage (`state.selected === 'design'`)**:
  - Expand **Design tokens** card with **Brand personality** (comma-separated traits), **Visual density**, **Surface style**, and **Corner style** selectors alongside colours, fonts, radius, and live WCAG contrast badge.
- **Build stage & Section Editor**:
  - Section Editor gains:
    - **CTA target page** `<select data-cta-field="...">` dropdowns for every CTA in `loc.ctaFields`
    - **Repeating list controls** (`+ Add item` / `Remove #N`) for every list in `loc.repeatableLists`
  - Build **Pages & sections** outline also allows quick **+ Add section** inline per page.
- **Review & Approve stage (`state.selected === 'review'`)**:
  - **Review & Traceability Summary** card showing counts & status pills for Audiences served, Goals supported, Findings cited, Validation errors/warnings, and Remaining placeholders, plus explicit open gap details directly above the sign-off action.

## Verification Strategy

1. **Unit tests (`tests/studio/section-catalog.test.ts`)**: Verify every section in `SECTION_CATALOG` builds a valid `ComponentInstance` that passes `validateSiteSpec` with 0 errors on a fresh `research-first` spec, and verify repeatable list item templates validate cleanly too.
2. **HTTP API tests (`tests/studio/studio-project.test.ts`)**: Test `pages/add` (happy path, duplicate path rejection, nav wiring), `pages/remove` (home refusal, nav cleanup, dangling ref protection), `pages/nav`, `sections/add`, ETag conflict, and approval revocation on structural routes.
3. **Stand-in DOM Panel tests (`tests/studio/studio-project-panel.test.ts`)**: Exercise Brief CRUD, manual Research source/finding CRUD, Structure add page + traceability toggle + add section + remove page, Design direction fields, Build repeatable list add/remove + CTA target page picker, Review traceability summary, and assert `markupWrites === []`.
4. **Playwright Browser E2E (`tests/e2e-browser/studio-project.spec.ts`)**: End-to-end test in real Chromium creating a blank project, authoring across Brief → Research → Structure (adding a Services page, linking traceability, adding a Feature Grid section) → Design (direction + tokens) → Build (adding a feature item & editing copy) → Review & Approve → Publish with zero manual YAML edits.
5. **Full repo gates**: `pnpm typecheck`, `pnpm build`, `pnpm --dir packages/create-sitespec build`, `pnpm validate:example`, `pnpm test`, `pnpm test:browser`.
