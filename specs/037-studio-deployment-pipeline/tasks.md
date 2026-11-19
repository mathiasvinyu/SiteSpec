# Tasks: Automated Deployment & Edge Production Pipeline (Feature 037)

**Input**: Design documents from `/specs/037-studio-deployment-pipeline/`
**Prerequisites**: `plan.md`, `spec.md`, `research.md`, `data-model.md`, `contracts/`, `quickstart.md`

## Format: `[ID] [P?] [Story] Description`

- **[P]**: Can run in parallel (different files, no dependencies)
- **[Story]**: Which user story this task belongs to (e.g., US1, US2, US3)
- Include exact file paths in descriptions

---

## Phase 1: Setup (Shared Infrastructure)

**Purpose**: Type definitions and test harness for preflight audits, deployment records, and edge providers

- [ ] T001 Define TypeScript interfaces for PreflightAuditReport, AuditCheckItem, DeploymentRecord, EdgeProvider, and DeploymentTriggerRequest in `src/studio/types.ts`
- [ ] T002 [P] Create test scaffold for preflight accessibility audits and edge adapter generation in `tests/unit/studio-deployer.test.ts`

---

## Phase 2: Foundational (Blocking Prerequisites)

**Purpose**: Core deployment coordinator engine running WCAG AA contrast calculations, SEO audits, and adapter output generators

**⚠️ CRITICAL**: Must be completed before deployment endpoints or UI dashboard can execute

- [ ] T003 Implement `StudioDeploymentCoordinator` with `runPreflightAudit`, `generateEdgeConfig`, and `getDeploymentHistory` in `src/studio/deployment-coordinator.ts`
- [ ] T004 Write unit tests verifying WCAG AA contrast gating (pass on $\ge 4.5:1$, fail on $< 4.5:1$) and edge config generation in `tests/unit/studio-deployer.test.ts`
- [ ] T005 [P] Implement HTTP endpoints `POST /api/studio/deploy/preflight`, `POST /api/studio/deploy/trigger`, and `GET /api/studio/deploy/history` in `src/studio/server.ts`

**Checkpoint**: Foundation ready — Pre-flight auditing and deployment triggers operational via API.

---

## Phase 3: User Story 1 - Pre-Flight Quality & Accessibility Release Gating (Priority: P1) 🎯 MVP

**Goal**: Studio audits WCAG AA contrast, SEO titles, and schema validity, visually reporting checklist pass/fail and blocking releases on failures.

**Independent Test**: Introduce low contrast color, click "Run Pre-Flight Audit", verify audit fails and "Deploy to Production" button is disabled.

### Implementation for User Story 1

- [ ] T006 [US1] Implement WCAG AA relative luminance contrast algorithm in `src/studio/deployment-coordinator.ts`
- [ ] T007 [US1] Create the **Deploy & Edge** dashboard tab in Studio UI with audit scorecard checklist in `src/studio/server.ts`
- [ ] T008 [US1] Wire "Run Pre-Flight Audit" button and display real-time pass/fail status with deployment gate lock in `src/studio/server.ts`
- [ ] T009 [US1] Write automated test verifying pre-flight audit evaluation and release gating in `tests/unit/studio-deployer.test.ts`

**Checkpoint**: User Story 1 complete! Pre-flight accessibility and quality gate actively protects production releases.

---

## Phase 4: User Story 2 - One-Click Edge Deployment Configuration & Execution (Priority: P2)

**Goal**: Select edge provider (Cloudflare, Vercel, Netlify, or Export Bundle), click "Deploy", stream live terminal build logs, and receive production URL.

**Independent Test**: Select "Cloudflare Pages", click "Deploy", verify `wrangler.toml`, `_headers`, and `_redirects` are generated, and check live log stream.

### Implementation for User Story 2

- [ ] T010 [US2] Implement provider configuration generators for Cloudflare Pages (`wrangler.toml`, `_headers`, `_redirects`), Vercel (`vercel.json`), and Netlify (`netlify.toml`) in `src/studio/deployment-coordinator.ts`
- [ ] T011 [US2] Implement production build trigger and log streaming buffer in `src/studio/deployment-coordinator.ts`
- [ ] T012 [US2] Add Provider Selector dropdown, live Deploy Log terminal view, and "Deploy to Production" action in `src/studio/server.ts`
- [ ] T013 [US2] Write unit and integration tests verifying edge file outputs and deployment trigger execution in `tests/unit/studio-deployer.test.ts`

**Checkpoint**: User Stories 1 & 2 complete! Edge configs and production releases are generated with a single click.

---

## Phase 5: User Story 3 - Deployment History & Environment Status Overview (Priority: P3)

**Goal**: Persistent release history in `.sitespec/deployments.json` tracking timestamps, git commit hashes, providers, and live URLs.

**Independent Test**: Trigger a deployment, refresh Studio, and verify that the past release appears in the History table with a green "Live" badge.

### Implementation for User Story 3

- [ ] T014 [US3] Implement persistent deployment history store reading and appending `.sitespec/deployments.json` in `src/studio/deployment-coordinator.ts`
- [ ] T015 [US3] Render Recent Releases table in the Studio Deploy tab displaying commit hash, provider, timestamp, and clickable URL in `src/studio/server.ts`
- [ ] T016 [US3] Write integration test verifying history file persistence across restarts in `tests/unit/studio-deployer.test.ts`

**Checkpoint**: All user stories complete! Pre-flight auditing, edge adapter generation, live log streaming, and deployment history are functional.

---

## Phase 6: Polish & Cross-Cutting Concerns

**Purpose**: System stability, performance, and validation

- [ ] T017 [P] Document edge deployment adapters and pre-flight auditing in `docs/deployment-guide.md`
- [ ] T018 Run end-to-end quickstart validation per `specs/037-studio-deployment-pipeline/quickstart.md`

---

## Dependencies & Execution Order

### Phase Dependencies
- **Phase 1 (Setup)**: Can start immediately.
- **Phase 2 (Foundational)**: Depends on Phase 1; BLOCKS all user stories.
- **Phase 3 (US1 - MVP)**: Depends on Phase 2; enables pre-flight audit gating.
- **Phase 4 (US2)**: Depends on US1 (gated behind passing pre-flight).
- **Phase 5 (US3)**: Depends on US1 & US2.
- **Phase 6 (Polish)**: Runs after all user stories are complete.

### Parallel Opportunities
- T001, T002 (Phase 1) can run in parallel.
- T005 (Phase 2) can run in parallel with T003/T004.
- T017 (Polish) can run in parallel with T018.
