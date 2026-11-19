# Tasks: Bidirectional Headless CMS Sync & Drift Detection (Feature 035)

**Input**: Design documents from `/specs/035-bidirectional-cms-sync/`
**Prerequisites**: `plan.md`, `spec.md`, `research.md`, `data-model.md`, `contracts/`, `quickstart.md`

## Format: `[ID] [P?] [Story] Description`

- **[P]**: Can run in parallel (different files, no dependencies)
- **[Story]**: Which user story this task belongs to (e.g., US1, US2, US3)
- Include exact file paths in descriptions

---

## Phase 1: Setup (Shared Infrastructure)

**Purpose**: Type declarations and test harness for CMS introspection and drift comparison

- [ ] T001 Define TypeScript interfaces for NormalizedCMSCollection, NormalizedCMSField, FieldDriftItem, CollectionDriftReport, and ReconcileFieldAction in `src/studio/types.ts`
- [ ] T002 [P] Create test scaffold for CMS drift detection and schema normalization in `tests/unit/cms-drift-detector.test.ts`

---

## Phase 2: Foundational (Blocking Prerequisites)

**Purpose**: Core CMS schema introspection and drift comparison engine that all stories depend on

**⚠️ CRITICAL**: Must be completed before drift detection endpoints or reconciliation UI can function

- [ ] T003 Implement `CMSDriftDetector` with `introspectCMSSchema` and `computeDrift` in `src/studio/cms-drift-detector.ts`
- [ ] T004 Write unit tests verifying drift categorization (`ADDED_IN_CMS`, `REMOVED_IN_CMS`, `TYPE_MISMATCH`, `IN_SYNC`) in `tests/unit/cms-drift-detector.test.ts`
- [ ] T005 [P] Implement HTTP endpoint `POST /api/studio/cms/drift` in `src/studio/server.ts`

**Checkpoint**: Foundation ready — Schema introspection and drift calculation verified and responsive via API.

---

## Phase 3: User Story 1 - Headless CMS Drift Detection & Audit (Priority: P1) 🎯 MVP

**Goal**: Studio inspects CMS collections vs. `sitespec.yaml` and displays visual drift status badges and discrepancy table.

**Independent Test**: Introduce a new field in CMS collection, click "Check CMS Drift" in Studio, and verify that the table lists the field with status `ADDED_IN_CMS`.

### Implementation for User Story 1

- [ ] T006 [US1] Implement Payload v3 collection schema extractor reading `apps/cms` or `my-headless-corp` collection configs in `src/studio/cms-drift-detector.ts`
- [ ] T007 [US1] Create the CMS Sync Drawer/Tab UI in `src/studio/server.ts` displaying connection status, drift summary pill, and table of collections
- [ ] T008 [US1] Add "Check CMS Drift" trigger button and dynamic drift row rendering in `src/studio/server.ts`
- [ ] T009 [US1] Write automated test verifying end-to-end drift computation and status reporting in `tests/unit/cms-drift-detector.test.ts`

**Checkpoint**: User Story 1 complete! Studio detects and surfaces CMS schema drift visually.

---

## Phase 4: User Story 2 - One-Click Spec Reconciliation & Re-synthesis (Priority: P2)

**Goal**: Review drifted fields and reconcile them into `sitespec.yaml` with one click while preserving comments and structure.

**Independent Test**: Click "Accept into Spec" on a drifted field, verify `sitespec.yaml` is updated on disk with the new field, and verify drift clears to `In Sync`.

### Implementation for User Story 2

- [ ] T010 [US2] Implement `reconcileSpec` in `src/studio/cms-drift-detector.ts` using `NodeMutator` to append newly accepted fields into `sitespec.yaml` collections/entities
- [ ] T011 [US2] Implement HTTP endpoint `POST /api/studio/cms/reconcile` in `src/studio/server.ts`
- [ ] T012 [US2] Add one-click "Accept into Spec" and "Reconcile All" actions with confirmation dialogs in `src/studio/server.ts`
- [ ] T013 [US2] Write unit and integration tests verifying non-destructive YAML reconciliation in `tests/unit/cms-drift-detector.test.ts`

**Checkpoint**: User Stories 1 & 2 complete! External CMS edits can be synchronized back into canonical specifications in one click.

---

## Phase 5: User Story 3 - Real-Time Webhook / Polling Sync Daemon (Priority: P3)

**Goal**: Real-time webhook listener and live preview refresh upon CMS content/schema changes.

**Independent Test**: Post an update event to `/api/studio/cms/sync` and verify that Studio logs the activity and triggers canvas soft reload.

### Implementation for User Story 3

- [ ] T014 [US3] Implement webhook receiver endpoint `POST /api/studio/cms/sync` in `src/studio/server.ts`
- [ ] T015 [US3] Add webhook broadcast dispatch to signal the preview canvas iframe (`sitespec:studio:reload`) on CMS update events in `src/studio/server.ts`
- [ ] T016 [US3] Write integration test verifying webhook reception and live canvas reload dispatch in `tests/unit/cms-drift-detector.test.ts`

**Checkpoint**: All user stories complete! Bidirectional drift detection, reconciliation, and live webhook syncing are operational.

---

## Phase 6: Polish & Cross-Cutting Concerns

**Purpose**: System stability, performance, and validation

- [ ] T017 [P] Add documentation on CMS synchronization and drift management to `docs/cms-sync-guide.md`
- [ ] T018 Run end-to-end quickstart validation per `specs/035-bidirectional-cms-sync/quickstart.md`

---

## Dependencies & Execution Order

### Phase Dependencies
- **Phase 1 (Setup)**: Can start immediately.
- **Phase 2 (Foundational)**: Depends on Phase 1; BLOCKS all user stories.
- **Phase 3 (US1 - MVP)**: Depends on Phase 2; enables drift inspection.
- **Phase 4 (US2)**: Depends on US1 (requires detected drift to reconcile).
- **Phase 5 (US3)**: Depends on US1 & US2.
- **Phase 6 (Polish)**: Runs after all user stories are complete.

### Parallel Opportunities
- T001, T002 (Phase 1) can run in parallel.
- T005 (Phase 2) can run in parallel with T003/T004.
- T017 (Polish) can run in parallel with T018.
