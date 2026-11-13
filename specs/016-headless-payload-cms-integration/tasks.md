# Tasks: Headless Payload CMS Client & Dynamic Data Ingestion

**Input**: Design documents from `/specs/016-headless-payload-cms-integration/`  
**Prerequisites**: [spec.md](./spec.md), [plan.md](./plan.md), [research.md](./research.md), [data-model.md](./data-model.md), [quickstart.md](./quickstart.md)

---

## Phase 1: Setup & Types

- [x] T001 Update `GenerateOptions` in `packages/astro-generator/src/types.ts` to support `cms?: 'payload' | 'none'`.
- [x] T002 [P] Create initial test suite skeleton `packages/astro-generator/tests/payload-client.test.ts`.

---

## Phase 2: Foundational Client Generation (User Story 1 - P1)

**Goal**: Emit a lightweight, zero-dependency Payload REST client (`src/lib/payload-client.ts`) into the generated Astro project.

- [x] T003 Implement `packages/astro-generator/src/pipeline/07-payload-client.ts` containing the TypeScript template for `PayloadClient`.
- [x] T004 Wire `07-payload-client.ts` into `packages/astro-generator/src/generator.ts` when `options.cms === 'payload'` (or by default when collections exist).
- [x] T005 Emit `.env.example` in `packages/astro-generator/src/generator.ts` with `PAYLOAD_PUBLIC_SERVER_URL` and `PAYLOAD_API_KEY`.
- [x] T006 Add unit tests in `packages/astro-generator/tests/payload-client.test.ts` verifying `src/lib/payload-client.ts` and `.env.example` are emitted properly.

---

## Phase 3: Dynamic Route Ingestion & Offline Fallback (User Story 2 - P1)

**Goal**: Enable dynamic routes (`/services/[slug].astro`) to fetch records live from Payload while maintaining zero-breakage deterministic fallback to local mock seed data.

- [x] T007 Update `renderAstroPage()` in `packages/astro-generator/src/pipeline/06-resolve-comps.ts` to emit async `getStaticPaths()` that imports `payloadClient`, queries the collection with a timeout guard, and falls back to `mock-content.json`.
- [x] T008 Add tests in `packages/astro-generator/tests/payload-client.test.ts` verifying that `getStaticPaths()` handles both live queries and offline fallback without errors.

---

## Phase 4: Polish & Monorepo Validation

- [x] T009 Run full monorepo typecheck and Vitest suite: `pnpm test`.
- [x] T010 Run Playwright browser tests: `pnpm run test:browser`.
- [x] T011 Commit implementation to `feature/headless-payload-cms`.

