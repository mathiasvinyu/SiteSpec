# Tasks: Full Payload CMS App Scaffolding & Seed Synchronization

**Input**: Design documents from `/specs/017-payload-cms-app-scaffolding/`  
**Prerequisites**: [spec.md](./spec.md), [plan.md](./plan.md), [research.md](./research.md)

---

## Phase 1: Setup & Generators Infrastructure

- [x] T001 Implement `packages/payload-adapter/src/generators/app-files.ts` to generate `package.json`, `tsconfig.json`, `next.config.mjs`, and `.env.example`.
- [x] T002 Implement `packages/payload-adapter/src/generators/config.ts` to generate `payload.config.ts` with SQLite/Postgres selection, CORS setup, and collection registrations.
- [x] T003 Implement `packages/payload-adapter/src/generators/seed.ts` to generate `src/seed.ts` containing the Local API data seeder based on SiteSpec mock hydration.

---

## Phase 2: Adapter Integration (User Story 1 & 2 - P1)

- [x] T004 Update `PayloadCMSAdapter.generate()` in `packages/payload-adapter/src/adapter.ts` to emit the complete project structure (root configs, `src/collections/`, `src/seed.ts`).
- [x] T005 Add default `Users` and `Media` collection schemas to `packages/payload-adapter/src/generators/collections.ts`.
- [x] T006 Update `packages/payload-adapter/src/index.ts` to export new generator functions.

---

## Phase 3: Testing & Verification (User Story 3 - P2)

- [x] T007 Create `packages/payload-adapter/tests/app-scaffolding.test.ts` verifying all files, database adapter selection, CORS, and seed functions are emitted.
- [x] T008 Run monorepo typecheck and vitest suite: `pnpm test`.
- [x] T009 Run Playwright E2E browser tests: `pnpm run test:browser`.
- [x] T010 Commit changes to `feature/headless-payload-cms`.

