# Feature Specification: Full CMS Content Binding & Dynamic Data Hydration

**Feature Branch**: `feature/020-full-cms-content-binding`  
**Feature Number**: `020`  
**Created**: 2026-11-15  
**Status**: Draft  
**Input**: User description: "Ensure the mapping of data fields and full CMS experience is happening correctly to enable full control of the sites we create."

---

## 1. Executive Summary

SiteSpec generates both an Astro frontend application (`apps/web`) and a headless CMS backend (`apps/cms`, e.g. Payload CMS 3.x, Sanity, or WordPress). Currently, the CMS scaffolds collections and seeds initial data, but the frontend still renders static data defined at generation time.

**Feature 020** delivers the **Full CMS Content Binding & Live Data Ingestion Engine**:
1. **CMS Globals & Site-Wide Settings**: Maps `sitespec.yaml` site identity, navigation menus, and global footers into first-class CMS Globals (`Header`, `Footer`, `SiteSettings`).
2. **Frontend Dynamic Data Fetching**: Equips the Astro frontend (`apps/web`) with a robust CMS client (`src/lib/cms-client.ts`) that fetches live collection records and globals from the CMS API endpoints (`/api/globals/site-settings`, `/api/service`, etc.) at build/render time, with seamless static fallback when offline.
3. **Template Hydration & Dynamic Routing**: Binds section components (`Hero`, `Stats`, `FeatureGrid`, `CTA`, `Testimonials`) and dynamic collection routes (`/services/[slug]`, `/case-studies/[slug]`) to live CMS records.
4. **Rich Text & Media Field Resolvers**: Seamlessly renders Lexical/Slate rich text ASTs and resolves CMS upload media URLs directly into frontend image components.

---

## 2. User Scenarios & Testing *(mandatory)*

### User Story 1 - Dynamic CMS-Driven Page Sections (Priority: P1) 🎯 MVP

As a content editor or marketing manager,  
I want changes made in the CMS admin panel (e.g. updating a service title, editing a case study, or publishing a new team member) to immediately reflect on the generated Astro website upon build/refresh,  
So that I have full editorial control over the site's content without editing code or redeploying specifications.

**Why this priority**: Core value proposition of a headless CMS. Without live data binding, the CMS is disconnected from the website.

**Independent Test**:
1. Spin up a headless monorepo instance (`my-headless-corp`).
2. Edit the title of a Service in Payload Admin from "Thermal Energy Optimization" to "Advanced Industrial Thermal Recovery".
3. Re-run `pnpm --filter @my-headless-corp/web build` or load Astro dev server; verify that the homepage and service cards display the updated title.

**Acceptance Scenarios**:
1. **Given** a running Payload CMS instance with collection records, **When** the Astro site renders `index.astro`, **Then** it queries the CMS API client and populates the section components with the live collection records.
2. **Given** the CMS service is temporarily unreachable, **When** Astro builds, **Then** it falls back gracefully to local cached mock data without crashing the build.

---

### User Story 2 - Global Site Settings & Navigation Control (Priority: P2)

As a site administrator,  
I want to manage top navigation links, footer copyright, company contact details, and social media links directly inside the CMS Globals section,  
So that global site elements can be edited centrally without hardcoding.

**Why this priority**: Navbars, footers, and contact banners are edited frequently by business owners.

**Independent Test**:
1. Navigate to Payload Admin Globals (`Site Settings` or `Navigation`).
2. Update the phone number or add a new navbar menu item.
3. Refresh the Astro frontend and verify the layout navbar and footer render the new menu item and updated contact details.

**Acceptance Scenarios**:
1. **Given** `sitespec.yaml` containing navigation and contact info, **When** `payload-adapter` generates `apps/cms`, **Then** it generates Payload Global configs (`SiteSettings.ts`, `Navigation.ts`).
2. **Given** `DefaultLayout.astro`, **When** rendered, **Then** it fetches the `Navigation` global to build the header menu and footer links.

---

### User Story 3 - Dynamic Collection Detail Routes (`/[collection]/[slug]`) (Priority: P3)

As a prospective customer visiting the website,  
I want to click on any service or case study card and view a dedicated, fully styled detail page,  
So that I can read full project descriptions, rich text case histories, and client outcomes.

**Why this priority**: Completes the full content marketing funnel by providing deep content pages for all CMS collections.

**Independent Test**:
1. Build Astro site with dynamic collection routes `src/pages/services/[slug].astro`.
2. Access `http://localhost:4321/services/thermal-energy-optimization`.
3. Verify that the page renders the full service body, deliverables list, and related case studies fetched from the CMS.

**Acceptance Scenarios**:
1. **Given** collections defined in SiteSpec, **When** `astro-generator` compiles pages, **Then** it generates `getStaticPaths()` routes querying `GET /api/[collection]`.
2. **Given** rich text fields in Payload collections, **When** rendered on the detail page, **Then** Lexical AST nodes are rendered into clean semantic HTML.

---

## 3. Requirements *(mandatory)*

### Functional Requirements
- **FR-001**: `@sitespec/payload-adapter` MUST generate Payload Global configs (`src/globals/SiteSettings.ts`, `src/globals/Navigation.ts`) registered in `payload.config.ts`.
- **FR-002**: `@sitespec/astro-generator` MUST generate a unified CMS client `src/lib/cms-client.ts` in the Astro application capable of querying `/api/globals/:slug` and `/api/:collection`.
- **FR-003**: `src/lib/cms-client.ts` MUST support environment configuration (`CMS_URL`, `CMS_API_KEY`) defaulting to `http://localhost:3000` with graceful offline fallback to `mock-data.json`.
- **FR-004**: Section components in Astro (`FeatureGrid.astro`, `Stats.astro`, `MediaGallery.astro`) MUST accept data fetched from the CMS client and render collection fields dynamically.
- **FR-005**: `@sitespec/astro-generator` MUST generate dynamic detail routes (`src/pages/[collection]/[slug].astro`) for routable collections with `getStaticPaths()` integration.
- **FR-006**: The compiler MUST provide a RichText renderer utility converting Payload Lexical JSON nodes into sanitized HTML or Astro components.

### Non-Functional & Governance Requirements
- **NFR-001 (Offline Resilience)**: Astro frontend MUST build successfully even if the CMS server is offline at build time (using local fallback hydration).
- **NFR-002 (Type Safety)**: Emitted CMS client MUST export TypeScript interfaces matching the generated collection schemas.
- **NFR-003 (Deterministic Generation)**: Code generators must produce idempotent, formatted TypeScript/Astro source files.

---

## 4. Success Criteria *(mandatory)*

- **SC-001**: Updating a record in Payload CMS at `http://localhost:3000/admin` is immediately reflected when querying the API and rendering the Astro page.
- **SC-002**: Astro site builds with `pnpm build` in under 15 seconds without CMS connection errors.
- **SC-003**: 100% green tests in workspace unit and integration test suite (`pnpm test`).
