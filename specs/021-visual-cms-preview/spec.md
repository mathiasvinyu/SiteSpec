# Feature Specification: Visual CMS Live Preview & Draft Mode

**Feature Branch**: `feature/021-visual-cms-preview`  
**Feature Number**: `021`  
**Created**: 2026-11-15  
**Status**: Draft  
**Input**: Sequence Roadmap Feature 1: "Visual CMS Preview & Live Draft Mode (preview-iframe) - in-CMS live preview iframe allowing editors to see the Astro site render drafts in real time directly inside the CMS admin panel."

---

## 1. Executive Summary

When content editors and marketers update content in a headless CMS (Payload, Sanity, WordPress), they currently have to save or publish changes and switch browser tabs to view their modifications on the live website.

**Feature 021** establishes **Live Visual CMS Preview & Draft Mode**:
1. **In-Admin Split-Screen Preview**: Integrates a live preview drawer/iframe directly into the CMS admin panel for routable collections (Services, Case Studies, Pages) that renders the Astro frontend alongside the editing form.
2. **Secure Draft Secret & Preview API**: Equips Astro with a preview endpoint (`/api/preview?secret=...&slug=...&collection=...`) that enables Astro SSR/preview middleware to query draft (unpublished) records from the CMS.
3. **Payload 3.x Live Preview Plugin Configuration**: Automatically configures `admin.livePreview` in `payload.config.ts` pointing to the Astro frontend origin (`http://localhost:4321`) with collection URL resolvers.
4. **Sanity Studio Document Preview View**: Scaffolds Iframe preview views in Sanity Studio desk structure for side-by-side editing.

---

## 2. User Scenarios & Testing *(mandatory)*

### User Story 1 - Real-Time Side-by-Side Payload Preview (Priority: P1) 🎯 MVP

As a content author editing a service or case study in Payload CMS,  
I want a split-screen or live preview button inside the document editor that loads the exact Astro page in an iframe,  
So that I can see typography, layout, and image placements render in real time before publishing.

**Why this priority**: Immediate feedback loop removes editorial friction and prevents drafting mistakes.

**Independent Test**:
1. Open a Service document in Payload Admin (`http://localhost:3000/admin/collections/service/...`).
2. Click the "Live Preview" tab/panel.
3. Verify an embedded iframe loads the Astro service page at `http://localhost:4321/services/[slug]`.
4. Edit the title; verify the iframe reflects the draft state.

**Acceptance Scenarios**:
1. **Given** a collection with `routeable: true`, **When** `payloadAdapter.generate()` runs, **Then** `payload.config.ts` configures `admin.livePreview` with matching collection URL functions.
2. **Given** Payload Live Preview active, **When** iframe loads Astro URL, **Then** Astro does not block embedding via `X-Frame-Options` or CSP.

---

### User Story 2 - Astro Draft Mode Endpoint & Preview Cookies (Priority: P2)

As a site visitor viewing the website,  
I should only see published content, while authenticated CMS previewers should see draft/unpublished changes via secure signed preview cookies,  
So that unreleased content is never leaked to the public.

**Why this priority**: Security and compliance mandate for enterprise editorial workflows.

**Independent Test**:
1. Request `http://localhost:4321/services/upcoming-service` without preview cookies $\implies$ returns 404 or published version.
2. Call `http://localhost:4321/api/preview?secret=...&collection=service&slug=upcoming-service` $\implies$ sets cookie and redirects to draft preview.

**Acceptance Scenarios**:
1. **Given** an invalid preview secret, **When** `/api/preview` is requested, **Then** it responds with HTTP 401 Unauthorized.
2. **Given** a valid preview secret, **When** `/api/preview` is requested, **Then** it sets `__sitespec_preview` cookie and redirects to the target page.

---

### User Story 3 - Responsive Breakpoint Controls & Sanity Studio Preview (Priority: P3)

As a designer or mobile content editor,  
I want the preview drawer to support responsive viewport toggles (Mobile 375px, Tablet 768px, Desktop 1280px) and work in Sanity Studio,  
So that I can test layout responsiveness across devices before publishing.

**Why this priority**: Ensures multi-device visual fidelity across all supported CMS platforms.

**Independent Test**:
1. Open Sanity Studio or Payload live preview.
2. Toggle between Mobile, Tablet, and Desktop viewports.
3. Verify iframe resizes seamlessly without page reloads.

---

## 3. Requirements *(mandatory)*

### Functional Requirements
- **FR-001**: `@sitespec/payload-adapter` MUST configure `admin.livePreview` in `payload.config.ts` mapping routable collections to `http://localhost:4321/[collection]/[slug]`.
- **FR-002**: `admin.livePreview.breakpoints` MUST support Desktop (`1280px`), Tablet (`768px`), and Mobile (`375px`).
- **FR-003**: `@sitespec/astro-generator` MUST emit an Astro API route `src/pages/api/preview.ts` validating preview tokens and redirecting to the target collection slug.
- **FR-004**: `@sitespec/astro-generator` MUST generate `src/pages/api/exit-preview.ts` clearing the preview cookie.
- **FR-005**: Generated Astro layouts MUST allow iframe embedding from the CMS origin (e.g. `http://localhost:3000`).

### Non-Functional Requirements
- **NFR-001 (Zero Downtime / Offline Safety)**: If Astro frontend is offline, the CMS preview drawer displays a graceful connection fallback message rather than crashing.
- **NFR-002 (Security)**: The preview endpoint MUST enforce a shared secret (`PREVIEW_SECRET`) to prevent unauthorized draft access.

---

## 4. Success Criteria *(mandatory)*

- **SC-001**: Clicking Live Preview in Payload Admin displays the live Astro page rendering inside an iframe.
- **SC-002**: 100% green tests across workspace test suite (`pnpm test`).
