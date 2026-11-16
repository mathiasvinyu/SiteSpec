# Tasks: 027 Studio Project Hub & AI Workspace Orchestrator

**Input**: Design documents from `/specs/027-studio-project-hub/`
**Prerequisites**: plan.md, spec.md, research.md, data-model.md, contracts/

## Format: `[ID] [P?] [Story] Description`
- **[P]**: Can run in parallel (different files, no dependencies)
- **[Story]**: Which user story this task belongs to (e.g. US1, US2, US3, US4)

---

## Phase 1: Setup & Data Entities

**Purpose**: Project initialization and core type definitions

- [x] T001 Define orchestrator types and data models in `src/studio/types.ts` (`ProcessTarget`, `ProcessState`, `ProcessStatus`, `OrchestratorStatusResponse`)
- [x] T002 [P] Export new orchestrator types from `src/studio/index.ts`
- [x] T003 [P] Add CLI argument parsing for `--dir <workspace>` in `src/cli/sitespec.ts` to allow launching Studio directly on an existing headless workspace

---

## Phase 2: Foundational (Process Orchestrator Core)

**Purpose**: Core Node.js child process lifecycle manager that all Studio server APIs depend on

- [x] T004 Implement `ProcessOrchestrator` in `src/studio/process-orchestrator.ts`:
  - Process group spawning via `child_process.spawn()` with `detached: true`
  - Safe port checking via `net.createServer()` before launching
  - Log buffering (last 100 lines stdout/stderr per process)
- [x] T005 Implement clean process termination in `src/studio/process-orchestrator.ts`:
  - Process group kill `process.kill(-pid, 'SIGTERM')` with fallback `SIGKILL`
  - Teardown handlers on parent signals (`process.on('SIGINT')`, `process.on('SIGTERM')`, `process.on('exit')`)
- [x] T006 Write unit tests for `ProcessOrchestrator` in `tests/studio/process-orchestrator.test.ts` (spawn, state transitions, port conflicts, clean termination)

**Checkpoint**: Process lifecycle manager is verified and tested independently.

---

## Phase 3: User Story 1 - Zero-Terminal Dev Server Orchestration (Priority: P1) 🎯 MVP

**Goal**: Enable starting, stopping, and inspecting `apps/web` and `apps/cms` dev servers directly from Studio via REST APIs and UI status pills without user terminal interaction.

- [x] T007 [US1] Add orchestrator REST endpoints in `src/studio/server.ts`:
  - `GET /api/orchestrator/status`
  - `POST /api/orchestrator/start`
  - `POST /api/orchestrator/stop`
- [x] T008 [US1] Connect `ProcessOrchestrator` instance to `src/studio/server.ts` request handlers
- [x] T009 [US1] Build Studio Project Hub UI header and server control bar in `src/studio/server.ts`:
  - "Start Servers" / "Stop Servers" buttons
  - Live status indicators (🟢 Running, 🟡 Starting, 🔴 Stopped) with port numbers and uptime
  - Live log drawer/modal to inspect recent process output
- [x] T010 [US1] Write integration tests in `tests/studio/studio-orchestrator-api.test.ts` verifying API start/stop/status lifecycles

**Checkpoint**: At this point, User Story 1 is functional. A user running `sitespec studio --dir my-headless-corp` can turn both servers on/off via the web UI without opening extra terminal windows.

---

## Phase 4: User Story 2 - One-Click Preview & CMS Admin Access (Priority: P2)

**Goal**: Provide an embedded responsive preview simulator and direct links into the Payload CMS admin panel.

- [x] T011 [US2] Implement responsive preview frame in `src/studio/server.ts` with viewport toggles:
  - Desktop (1280px)
  - Tablet (768px)
  - Mobile (375px)
  - Auto-reload button and active URL path input
- [x] T012 [US2] Add quick-action button in Studio header: "Open CMS Admin" (`http://localhost:3000/admin`) and "Open Web Tab" (`http://localhost:4321/`)
- [x] T013 [US2] Add empty/offline placeholder state in preview iframe when servers are stopped, with a prominent "Start Servers to Preview" action

**Checkpoint**: User can preview pages inside Studio across viewports and jump into Payload CMS with one click.

---

## Phase 5: User Story 3 - Agent Blueprint Scaffolding (`CLAUDE.md` & `AGENTS.md`) (Priority: P3)

**Goal**: Automatically scaffold standardized `CLAUDE.md` and `AGENTS.md` instruction files in all generated monorepos so Claude Code and Antigravity respect the specification-first workflow.

- [x] T014 [US3] Create `generateAgentInstructions(projectName, spec)` helper in `src/cli/spin-orchestrator.ts`:
  - Emits `CLAUDE.md` and `AGENTS.md`
  - Outlines monorepo topology (`sitespec.yaml`, `apps/web`, `apps/cms`)
  - Mandatory rules: "Edit `sitespec.yaml` first, then generate, then customize"
  - Key commands reference (`sitespec validate`, `pnpm dev:web`, `pnpm dev:cms`, `pnpm build`)
- [x] T015 [US3] Update `spinHeadlessWorkspace` in `src/cli/spin-orchestrator.ts` to emit both files upon project creation
- [x] T016 [US3] Add one-click "Generate / Update AI Agent Docs" button in Studio UI for older workspaces lacking `CLAUDE.md`
- [x] T017 [US3] Update monorepo spin tests in `tests/e2e/headless-monorepo-spin.test.ts` to assert `CLAUDE.md` and `AGENTS.md` existence and contents

**Checkpoint**: Spun projects now include complete AI agent onboarding blueprints out of the box.

---

## Phase 6: User Story 4 - In-Studio Natural Language Refinement Bar (Priority: P4)

**Goal**: Enable users in Studio to prompt changes in plain English, generating reviewable proposals against `sitespec.yaml`.

- [x] T018 [US4] Add `POST /api/refine` and `POST /api/refine/apply` endpoints in `src/studio/server.ts` utilizing `@sitespec/change-planner`
- [x] T019 [US4] Add AI Refinement search/prompt input bar to Studio Project Hub UI
- [x] T020 [US4] Display proposal modal in Studio showing impacted routes, affected blocks, and spec diff with "Approve & Apply" button
- [x] T021 [US4] Write integration tests in `tests/studio/studio-refine.test.ts` for prompt submission and proposal application

---

## Phase 7: Polish & End-to-End Verification

**Purpose**: Validation, documentation, and clean workspace integration

- [x] T022 [P] Update `specs/027-studio-project-hub/quickstart.md` with final UI screenshots/details
- [x] T023 [P] Update root `README.md` and CLI documentation with `sitespec studio --dir`
- [x] T024 Run full test suite (`pnpm test`) and verify zero regressions across all packages
- [x] T025 Perform end-to-end manual verification on `my-headless-corp` from Studio UI (Zero terminal operations)

---

## Dependencies & Execution Order

- **Phase 1 (Setup)**: T001 → T002 → T003
- **Phase 2 (Foundational Orchestrator)**: T004 → T005 → T006 (blocks Phase 3)
- **Phase 3 (US1 - Zero-Terminal Servers)**: T007 → T008 → T009 → T010 (Delivers MVP!)
- **Phase 4 (US2 - Preview & CMS)**: T011 → T012 → T013
- **Phase 5 (US3 - Agent Scaffolding)**: T014 → T015 → T016 → T017 (Can run in parallel with Phase 4)
- **Phase 6 (US4 - AI Refinement)**: T018 → T019 → T020 → T021
- **Phase 7 (Polish & Verification)**: T022 → T023 → T024 → T025
