# Tasks: Unified Headless Monorepo & Spin Orchestration

**Input**: Design documents from `/specs/018-unified-headless-monorepo/`  
**Prerequisites**: [spec.md](./spec.md), [plan.md](./plan.md), [research.md](./research.md)

---

## Phase 1: Spin Orchestrator Engine (User Story 1 - P1)

- [ ] T001 Implement `spinHeadlessWorkspace` in `src/cli/spin-orchestrator.ts` to coordinate dual-app generation.
- [ ] T002 In `src/cli/spin-orchestrator.ts`, write root monorepo files:
  - `pnpm-workspace.yaml` declaring `packages: ['apps/*']`.
  - Root `package.json` with scripts: `dev`, `dev:web`, `dev:cms`, `build`, `start`.
  - `.gitignore` covering `node_modules`, `.next`, `dist`, `.astro`, `payload.db`.
  - `README.md` with startup instructions.
- [ ] T003 In `src/cli/spin-orchestrator.ts`, copy canonical `sitespec.yaml` to workspace root.

---

## Phase 2: Dual-App Ingestion & Environment Wiring (User Story 2 & 3 - P1 / P2)

- [ ] T004 Call `@sitespec/astro-generator` to generate `apps/web` (with `cms: 'payload'`).
- [ ] T005 Call `PayloadCMSAdapter.generate` to generate `apps/cms`.
- [ ] T006 Pre-wire `apps/web/.env` with `PAYLOAD_PUBLIC_SERVER_URL=http://localhost:3000`.
- [ ] T007 Pre-wire `apps/cms/.env` with `FRONTEND_URL=http://localhost:4321` and `DATABASE_URI=file:./payload.db`.
- [ ] T008 Update `src/cli/sitespec.ts` to register `sitespec spin <directory>` supporting `--archetype <name>` and `--cms <payload|none>`.

---

## Phase 3: Testing & Verification

- [ ] T009 Create `tests/e2e/headless-monorepo-spin.test.ts` verifying full monorepo generation, `.env` files, scripts, and pure static flat fallback.
- [ ] T010 Run monorepo test suite: `pnpm test`.
- [ ] T011 Run Playwright browser test suite: `pnpm run test:browser`.
- [ ] T012 Commit changes to `feature/headless-payload-cms`.
