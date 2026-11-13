# Feature Specification: Full Payload CMS App Scaffolding & Seed Synchronization

**Feature Branch**: `feature/headless-payload-cms`  
**Feature Number**: `017`  
**Created**: 2026-11-13  
**Status**: Draft  
**Input**: User description: "Proceed to Step 2. First run /speckit-specify so we know what we need to achieve, then plan after that."

---

## 1. Executive Summary

In Step 1 (Spec 016), we generated the **frontend data consumer**: a type-safe, resilient Payload REST client inside `@sitespec/astro-generator` with graceful fallback to seed mock data.

**Step 2** delivers the **backend data producer**: extending [`@sitespec/payload-adapter`](file:///Volumes/Sandbox/SiteSpec/packages/payload-adapter) to generate a complete, production-ready, bootable **Payload CMS 3.0 application** (`apps/cms` or standalone directory). This includes:
1. Bootable Next.js / Payload 3.0 project structure (`package.json`, `tsconfig.json`, `next.config.mjs`).
2. Central `payload.config.ts` linking all collection schemas dynamically derived from `spec.contentModel.contentTypes`.
3. Out-of-the-box database adapter (zero-config SQLite for instant local dev, switchable to PostgreSQL via environment variable).
4. Automated database seed script (`src/seed.ts`) that loads SiteSpec mock entries into Payload on first boot so editors immediately see populated content.
5. Environment configuration (`.env.example`) with CORS configured to allow the Astro frontend (`http://localhost:4321`).

---

## 2. User Scenarios & Testing *(mandatory)*

### User Story 1 - Turnkey Payload CMS App Scaffolding (Priority: P1)

As a full-stack engineer or agency developer,  
I want `@sitespec/payload-adapter` to scaffold an entire bootable Payload CMS v3 application directory,  
So that I can run `pnpm install && pnpm dev` inside the generated CMS folder and immediately access the Payload Admin Panel without manual configuration.

**Why this priority**: Scaffolding raw `.ts` collection files alone is not usable. A complete bootable app provides immediate developer velocity.

**Independent Test**: Generate a Payload app from a SiteSpec with collections (`services`, `testimonials`). Inspect the output directory for `package.json`, `payload.config.ts`, `collections/*.ts`, and verify all generated collection imports are registered in the main config.

**Acceptance Scenarios**:
1. **Given** a valid SiteSpec with `contentModel.contentTypes`, **When** `payloadAdapter.generate(spec, { outDir })` is executed, **Then** a bootable project is emitted with `package.json`, `payload.config.ts`, `src/collections/`, and `tsconfig.json`.
2. **Given** emitted collection files, **When** `payload.config.ts` is checked, **Then** every collection is imported and added to the `collections: [...]` array.

---

### User Story 2 - Automated Seed Data Synchronization (Priority: P1)

As a content editor opening the Payload Admin UI for the first time,  
I want the CMS database to be pre-seeded with the archetype's realistic mock content,  
So that the admin interface is populated immediately without requiring manual entry of initial records.

**Why this priority**: Preserves the "Zero Empty States" standard established in Phase 5 of the roadmap.

**Independent Test**: Verify that `src/seed.ts` is emitted containing seed records derived from SiteSpec mock data hydration, with a conditional check to only seed if collections are empty.

**Acceptance Scenarios**:
1. **Given** a SiteSpec with hydrated mock records, **When** the CMS is generated, **Then** `src/seed.ts` is emitted containing an automated seeding script.
2. **Given** `npm run seed` or an `onInit` hook in `payload.config.ts`, **When** executed, **Then** records are created via Payload's Local API (`payload.create`).

---

### User Story 3 - Database Adaptability & Cross-Origin Security (Priority: P2)

As a DevOps engineer deploying the CMS to staging or production,  
I want Payload configured with SQLite locally and PostgreSQL in production, with CORS pre-configured for the Astro frontend,  
So that local development requires zero external database dependencies while cloud deployment is production-ready.

**Why this priority**: Eliminates friction for local testing while maintaining cloud deployability.

**Independent Test**: Verify `payload.config.ts` uses `@payloadcms/db-sqlite` by default when `DATABASE_URI` starts with `file:` or is unset, and `@payloadcms/db-postgres` when configured. Verify `cors: [process.env.FRONTEND_URL || 'http://localhost:4321']`.

**Acceptance Scenarios**:
1. **Given** default environment settings, **When** the Payload config initializes, **Then** it selects SQLite database adapter pointing to `payload.db`.
2. **Given** the frontend origin `http://localhost:4321`, **When** the Astro site makes a fetch request, **Then** Payload returns the appropriate `Access-Control-Allow-Origin` header.

---

## 3. Edge Cases & Boundary Conditions

- **No Content Types in Spec**: If a SiteSpec has zero collection types, the generator emits a minimal `Users` and `Media` collection so the admin panel remains functional.
- **Reserved Slugs**: Slugs matching Payload internal endpoints (e.g. `users`, `payload-preferences`, `payload-migrations`) are prefixed or escaped safely.
- **Relational Field Targets**: If collection A references collection B (e.g., `services` references `case-studies`), the seed script creates referenced entries first to satisfy foreign key integrity.

---

## 4. Functional Requirements *(mandatory)*

- **FR-001**: `@sitespec/payload-adapter` MUST implement the full `CMSAdapter` contract and emit a standalone application bundle when `mode !== 'schema-only'`.
- **FR-002**: Emitted `package.json` MUST specify Payload 3.x dependencies (`payload`, `@payloadcms/next`, `@payloadcms/db-sqlite`, `@payloadcms/db-postgres`, `@payloadcms/richtext-lexical`).
- **FR-003**: `payload.config.ts` MUST configure:
  - `admin.user: 'users'`
  - `collections: [Users, Media, ...generatedCollections]`
  - `editor: lexicalEditor()`
  - `cors: [process.env.FRONTEND_URL || 'http://localhost:4321']`
- **FR-004**: The adapter MUST emit a seed script (`src/seed.ts`) populated with hydrated mock data for all defined content types.
- **FR-005**: Emitted code MUST pass TypeScript strict checking with no unresolvable local imports.

---

## 5. Success Criteria *(mandatory)*

- **SC-001**: Calling `payloadAdapter.generate(spec, { outDir })` emits a complete directory including `package.json`, `payload.config.ts`, `src/collections/`, `src/seed.ts`, and `.env.example`.
- **SC-002**: Unit tests in `packages/payload-adapter/tests/app-scaffolding.test.ts` verify all files, config bindings, and seed logic.
- **SC-003**: All existing adapter validation tests (`packages/payload-adapter/tests/contract.test.ts`) continue to pass with 0 regressions.

---

## 6. Assumptions & Dependencies

- Emitted Payload app targets **Payload CMS v3** running on Next.js 15 App Router.
- Local database default is SQLite via `@payloadcms/db-sqlite` to eliminate local Docker/database prerequisites.

