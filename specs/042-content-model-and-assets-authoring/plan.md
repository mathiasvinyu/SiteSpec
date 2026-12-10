# Implementation Plan: Content Model & Brand Assets Authoring in Studio

**Branch**: `042-content-model-and-assets-authoring` | **Date**: 2026-12-10 | **Spec**: [spec.md](./spec.md)

## Constitution Check (`v1.1.0`)

- **Principle I & III (Specification Is The Product / Single Source of Truth)**: PASS — All content types, fields, seed entries, and assets are authored directly in canonical `sitespec.yaml`.
- **Principle V (CMS-Agnostic Design)**: PASS — Uses canonical SiteSpec field types (`shortText`, `longText`, `richText`, `url`, `email`, `integer`, `decimal`, `boolean`, `date`, `media`) with zero CMS vendor leakage.
- **Principle XVI (Stage-Exhaustive 7-Stage Workflow)**: PASS — Surfaces `$.assets` placeholders inside Stage 5 (**Build**) alongside `$.contentModel`, ensuring novices resolve all content & media artefacts before **Review & approve**.
- **Principle XVIII & Section 4.5 (Single Validated `SpecEditor` Boundary)**: PASS — Every mutation uses `SpecEditor.mutate(...)` with `ifMatch` and `confirmRevokeApproval`; zero direct `fs.writeFileSync` to `sitespec.yaml`.
- **Security Invariant**: PASS — Client UI uses only `el(...)` and `textContent` (`markupWrites === []`).

## Implementation Architecture

1. **Read Model (`src/studio/project-model.ts`)**:
   - Add `placeholderCheck("build", "assets", "Brand & media assets", spec.assets, "$.assets")`.
   - Export `ContentModelView`, `ContentTypeView`, `ContentFieldView`, `SeedEntryView`, `AssetView`, `AssetBindingsView` on `ProjectModel`.
   - Compute `referencedBy` labels for every asset (Primary logo, Inverse logo, Monochrome logo, Default OG image, Page OG/sections).
2. **Validated Actions (`src/studio/project-actions.ts`)**:
   - `addContentType`, `removeContentType`, `addContentField`, `removeContentField`
   - `upsertSeedEntry`, `removeSeedEntry`
   - `upsertAsset`, `removeAsset`, `setAssetBinding`
   - Guardrails: unique kebab/camel IDs, protect last contentType / last field / `identifierField` / `slugField`, protect referenced assets (`422 ASSET_IN_USE`), auto-seed one entry when adding a collection to prevent `VAL-CON-007` warnings.
3. **API Routes (`src/studio/project-routes.ts`)**:
   - Wire all 9 POST routes under `/api/studio/project/{content-types,seed-entries,assets}/*`.
4. **Studio UI (`src/studio/project-panel.client.js`)**:
   - Render **Content collections & entries** (`[data-section="content-model"]`) and **Brand & media assets** (`[data-section="assets"]`) on Stage 5 (**Build**).
   - Clear new draft states in `resetAndRefresh()`.
5. **Verification**:
   - API tests in `tests/studio/studio-project.test.ts`
   - Panel DOM & `markupWrites === []` tests in `tests/studio/studio-project-panel.test.ts`
   - Real-browser Playwright E2E test in `tests/e2e-browser/studio-project.spec.ts`
   - Full gates: `pnpm typecheck`, `pnpm build`, `pnpm --dir packages/create-sitespec build`, `pnpm validate:example`, `pnpm test`, `pnpm test:browser`.
