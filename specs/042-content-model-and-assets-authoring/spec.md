# Feature Specification: Content Model & Brand Assets Authoring in Studio

**Feature Branch**: `042-content-model-and-assets-authoring`  
**Created**: 2026-12-10  
**Status**: Active  
**Input**: Sequence item 1 of 5 — Add guided editors in Studio for `contentModel.contentTypes`, `contentModel.seedEntries`, and `assets[]` (including brand logo / OG slot bindings), closing the last `TODO:` placeholder gaps in the Build stage and making CMS Sync & Drift directly actionable from Studio without hand-editing YAML.

## User Scenarios & Testing

### User Story 1 - Author Content Collections, Fields & Seed Entries in Build Stage (Priority: P1)

A novice user on the **Build** stage can view and manage structured content collections (`contentModel.contentTypes`), add or remove fields on any collection, create or delete collections, and author real sample/seed entries (`contentModel.seedEntries`) directly in Studio—replacing placeholder quotes/authors without touching raw YAML and keeping CMS collections in sync with `sitespec.yaml`.

**Acceptance Scenarios**:
1. **Given** a fresh research-first project on Stage 5 (**Build**), **When** the user opens **Content collections & entries**, **Then** they see the starter `Testimonial` collection, its fields (`quote`, `author`), and its starter seed entry (`testimonial-example`), with `TODO:` placeholders auto-clearing on focus.
2. **Given** an open project, **When** the user adds a new collection (e.g., `"Case Study"`), **Then** a schema-valid `contentType` (`id: case-study`) with default fields and a starter seed entry is saved through `SpecEditor` with zero validation errors and zero zero-seed advisory warnings.
3. **Given** a collection, **When** the user adds a field (e.g., `"Company"`, `shortText`) or removes a non-identifier field, **Then** `sitespec.yaml` updates through `SpecEditor` while blocking removal of `identifierField` or the last remaining field with a clear error.
4. **Given** a collection, **When** the user edits an existing seed entry, adds a new entry, or deletes an entry, **Then** `contentModel.seedEntries` updates cleanly via `SpecEditor` with valid content hash, preserved YAML comments, and ETag/approval-revocation protection.

### User Story 2 - Author Brand & Media Assets and Slot Bindings in Build Stage (Priority: P1)

A novice user on the **Build** stage can edit every registered asset's alt text, logical path, kind, and dimensions, add new media assets, bind primary logo / inverse logo / default social sharing (OG) image slots via plain-English pickers, and safely delete unused assets—closing all `$.assets[*].altText` `TODO:` gaps before Review & Approve.

**Acceptance Scenarios**:
1. **Given** a fresh project, **When** the user opens **Brand & media assets** in the **Build** stage, **Then** they see the three starter assets (`asset-logo-primary`, `asset-logo-inverse`, `asset-og-default`) with clear usage badges (`Primary logo`, `Inverse logo`, `Default OG image`), editable alt text that auto-clears `TODO:` on focus, and slot selector dropdowns.
2. **Given** a user adds a new asset (e.g. hero photo `media/hero-cafe.jpg`) and updates an asset's alt text or dimensions, **Then** `assets[]` persists cleanly through `SpecEditor` with re-stamped content hash.
3. **Given** an asset currently referenced by brand logos, global SEO OG image, or any page/section, **When** the user tries to remove it, **Then** the UI disables removal and the API refuses with `422 ASSET_IN_USE` without corrupting `sitespec.yaml`.

## Requirements

- **FR-001**: `buildProjectModel` MUST include a `build` stage placeholder check for `assets` (`$.assets`), expose structured `contentModel` (`contentTypes`, fields, `seedEntries`, usage, unfinished flags), and expose structured `assets` (`id`, `kind`, `logicalPath`, `altText`, `width`, `height`, `referencedBy`, `unfinished`) plus `assetBindings` (`logoPrimary`, `logoInverse`, `defaultOg`).
- **FR-002**: All Content Model & Asset mutations MUST flow exclusively through `SpecEditor` inside `src/studio/project-actions.ts`, enforcing ETag (`ifMatch`), schema/referential validation, canonical hash re-stamping, YAML comment preservation, and approval-revocation confirmation (`confirmRevokeApproval`).
- **FR-003**: Studio MUST expose validated HTTP endpoints under `/api/studio/project/content-types/*`, `/api/studio/project/seed-entries/*`, and `/api/studio/project/assets/*`.
- **FR-004**: `src/studio/project-panel.client.js` MUST render **Content collections & entries** and **Brand & media assets** cards on the **Build** stage using strictly `el(...)` and `textContent` (`markupWrites === []`), with `TODO:` auto-clear on focus and draft reset on project switch.
- **FR-005**: Full unit, API, panel, and Chromium Playwright E2E tests MUST cover the new authoring workflows and pass alongside all existing tests.
