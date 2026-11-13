# Feature Specification: Headless Payload CMS Client & Dynamic Data Ingestion

**Feature Branch**: `feature/headless-payload-cms`  
**Feature Number**: `016`  
**Created**: 2026-11-13  
**Status**: Draft  
**Input**: User description: "proceed with Step 1 specifications: Start with Payload CMS, creating and switching to a new branch for this feature"

---

## 1. Executive Summary

SiteSpec has fully validated its canonical schema, Astro frontend static compiler, and CMS collection code generators (`@sitespec/payload-adapter`). However, generated Astro frontends still rely strictly on pre-baked static JSON files (`mock-content.json`).

This feature implements **Step 1 of the Headless CMS Milestone**: Emitting a type-safe, resilient Payload CMS API client (`src/lib/payload-client.ts`) directly inside generated Astro websites, wiring dynamic page routes (`getStaticPaths()` and collection details) to query live Payload collections when available, while maintaining zero-breakage deterministic fallback to local seed data.

---

## 2. User Scenarios & Testing *(mandatory)*

### User Story 1 - Type-Safe Payload Client Generation (Priority: P1)

As a frontend developer or agency deploying a SiteSpec project with Payload CMS,  
I want `@sitespec/astro-generator` to generate a dedicated `src/lib/payload-client.ts` helper,  
So that my Astro application has standardized methods (`fetchCollection`, `fetchBySlug`, `fetchGlobal`) to query Payload collections via REST without writing custom boilerplate.

**Why this priority**: Without this client layer, Astro cannot communicate with a headless Payload instance. It is the fundamental bridge connecting the frontend to the CMS.

**Independent Test**: Compile a SiteSpec definition with `--cms payload`. Verify `src/lib/payload-client.ts` is emitted with query helpers matching the SiteSpec `contentModel.contentTypes`.

**Acceptance Scenarios**:
1. **Given** a SiteSpec with collection `services`, **When** the Astro project is generated, **Then** `src/lib/payload-client.ts` is created and exports `payloadClient` configured with `PAYLOAD_PUBLIC_SERVER_URL` and `PAYLOAD_API_KEY`.
2. **Given** a configured `payload-client.ts`, **When** `payloadClient.find('services')` is invoked, **Then** it sends a request to `${PAYLOAD_PUBLIC_SERVER_URL}/api/services` with appropriate headers.

---

### User Story 2 - Dynamic Page Data Ingestion with Graceful Fallback (Priority: P1)

As a site builder running local development or CI build pipelines,  
I want dynamic routes (such as `src/pages/services/[slug].astro`) to fetch records from Payload when the CMS is running,  
And automatically fall back to deterministic local mock seed data if Payload is offline or unconfigured.

**Why this priority**: Builds must remain deterministic and robust (Constitution Principle VI). If a developer runs an Astro build without booting the Payload backend, the build must still succeed with 100% zero empty states.

**Independent Test**:
1. Run `getStaticPaths()` with `PAYLOAD_PUBLIC_SERVER_URL` pointing to an active mock server -> receives live entries.
2. Run `getStaticPaths()` with no server active -> logs diagnostic warning and uses `mock-content.json` seamlessly without throwing an unhandled exception.

**Acceptance Scenarios**:
1. **Given** `PAYLOAD_PUBLIC_SERVER_URL` is set and reachable, **When** `getStaticPaths()` executes during `astro build`, **Then** paths and props are populated from live Payload records.
2. **Given** `PAYLOAD_PUBLIC_SERVER_URL` is unset or times out, **When** `getStaticPaths()` executes, **Then** it falls back to `mock-content.json` and completes static generation without failing.

---

### User Story 3 - Draft & Live Preview Authentication Protocol (Priority: P2)

As a content editor previewing unpublished changes in Payload CMS,  
I want Astro detail pages to support draft preview query parameters (`?preview=true&secret=...`),  
So that unpublished drafts can be reviewed visually in real time before publishing.

**Why this priority**: Live preview is a core expectation of any professional headless website workflow.

**Independent Test**: Call the preview endpoint with a draft secret token; verify that draft records are queried from Payload with `draft=true`.

**Acceptance Scenarios**:
1. **Given** a valid preview secret token, **When** a route is requested with `?preview=true`, **Then** the Payload client adds `draft=true` and authentication headers to retrieve unpublished revisions.
2. **Given** an invalid or missing preview secret token, **When** preview mode is requested, **Then** the request is rejected or defaults strictly to published records.

---

## 3. Edge Cases & Boundary Conditions

- **Payload Server Offline / Timeout**: If the Payload server does not respond within 3000ms during `getStaticPaths()`, the client must abort the HTTP fetch and immediately fallback to `mock-content.json` with a clear console warning.
- **Empty Collection in CMS**: If a collection exists in Payload but contains zero records, the client falls back to the canonical seed entries defined in the SiteSpec specification.
- **Pagination Limits**: If a collection has > 100 items, `fetchCollection` supports automatic pagination retrieval (`depth=1&limit=100`) to guarantee all static paths are created during SSG builds.
- **Schema Field Mismatches**: Extra fields in Payload do not break Astro components because props are sanitized against the canonical component contract.

---

## 4. Functional Requirements *(mandatory)*

- **FR-001**: `@sitespec/astro-generator` MUST accept an optional `cms: 'payload' | 'none'` generator option (defaulting to `'payload'` when CMS adapters are selected).
- **FR-002**: When `cms === 'payload'`, `@sitespec/astro-generator` MUST emit `src/lib/payload-client.ts`.
- **FR-003**: `src/lib/payload-client.ts` MUST expose methods:
  - `find<T>(collection: string, query?: Record<string, any>): Promise<T[]>`
  - `findBySlug<T>(collection: string, slug: string): Promise<T | null>`
  - `getGlobal<T>(slug: string): Promise<T>`
- **FR-004**: `06-resolve-comps.ts` MUST generate `getStaticPaths()` code in dynamic collection routes that tries `payloadClient.find(collectionSlug)` first, catching errors and falling back to `mock-content.json`.
- **FR-005**: The generator MUST emit a sample `.env.example` in the Astro root containing:
  ```bash
  PAYLOAD_PUBLIC_SERVER_URL=http://localhost:3000
  PAYLOAD_PREVIEW_SECRET=your-secure-preview-secret
  ```
- **FR-006**: Generated code MUST be 100% TypeScript strict-mode compliant with zero implicit `any` types.

---

## 5. Success Criteria *(mandatory)*

- **SC-001**: Generating an Astro project with `cms: 'payload'` produces a valid `src/lib/payload-client.ts` file.
- **SC-002**: `pnpm run test` and `pnpm run test:browser` continue to pass with 0 regressions.
- **SC-003**: New unit tests in `packages/astro-generator/tests/payload-client.test.ts` verify both live mock fetching and deterministic offline fallback.
- **SC-004**: Astro build completes in $< 2$ seconds when offline with zero unhandled rejections.

---

## 6. Assumptions & Dependencies

- Target CMS is **Payload CMS 3.0** (Next.js-based / REST / GraphQL).
- Default query protocol is Payload's standard REST API (`/api/{collection}?where[slug][equals]={slug}`).
- Astro runs in hybrid/static mode (SSG for standard routes with optional SSR for live preview endpoints).

