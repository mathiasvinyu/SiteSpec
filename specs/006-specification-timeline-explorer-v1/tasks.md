---
description: "Task list for Specification Timeline Explorer v1"
---

# Tasks: Specification Timeline Explorer v1

**Input**: Design documents from `specs/006-specification-timeline-explorer-v1/` (`spec.md`, `plan.md`, `research.md`, `data-model.md`, `contracts/timeline-services.ts`, `quickstart.md`).  
**Prerequisites**: `plan.md` (architecture & monorepo packages), `spec.md` (user stories P1–P3), `constitution.md` ("The Specification Is The Product", human oversight, auditable history).  
**Organization**: Tasks are structured by user story to enable vertical slice delivery: multi-stream timeline aggregation and time-travel scrubbing (P1) are proven before attaching element decision intelligence, evolution diffing, and visualizer UI components.

## Format: `[ID] [P?] [Story] Description`
- **[P]**: Can run in parallel (different files, no dependencies)
- **[Story]**: User story mapping (`[US1]` through `[US5]`, `[Setup]`, `[Foundation]`, `[Polish]`)
- Explicit package paths are included for every task.

---

## Phase 1: Setup (Monorepo Infrastructure)

**Purpose**: Initialize the 2 dedicated packages in the workspace.

- [x] T001 [Setup] Initialize package structure for `packages/timeline-engine` with `package.json` and `tsconfig.json`
- [x] T002 [Setup] Initialize package structure for `packages/timeline-visualizer` with `package.json` and `tsconfig.json`
- [x] T003 [P] [Setup] Configure root workspace dependencies, symlinks, and Vitest path aliases in `vitest.config.ts`

---

## Phase 2: Foundational (Blocking Prerequisites)

**Purpose**: Core timeline schemas, milestone categories, actor enumerations, and validation models required by all downstream stories.

**⚠️ CRITICAL**: No user story implementation can begin until this phase is complete.

- [x] T004 [P] [Foundation] Implement core enumerations (`TimelineMilestoneCategory`, `MilestoneActorType`) in `packages/timeline-engine/src/enums.ts`
- [x] T005 [P] [Foundation] Implement TypeScript interfaces and Zod validation schemas for `TimelineMilestone`, `DecisionProvenance`, `MilestoneComparison`, and `TimelineFilter` in `packages/timeline-engine/src/schemas.ts`
- [x] T006 [Foundation] Export public API and type guards in `packages/timeline-engine/src/index.ts`
- [x] T007 [Foundation] Unit tests for timeline models and Zod schema validation in `packages/timeline-engine/tests/schemas.test.ts`

**Checkpoint**: Foundation ready — domain models and validation schemas verified.

---

## Phase 3: User Story 1 - Chronological Milestone Aggregation (Priority: P1) 🎯 MVP Core

**Goal**: Ingest and stitch together records across version history, audit ledger, review cycles, comments, and proposals into a chronologically ordered `TimelineMilestone[]`.

**Independent Test**: Supply a project repository with version history commits, audit entries, review cycles, and refinement proposals, run `TimelineAggregator.getTimeline()`, and assert all events are normalized, correlated, and returned in strict timestamp sequence.

### Tests for User Story 1
- [x] T008 [P] [US1] Unit test for multi-stream event normalization and correlation in `packages/timeline-engine/tests/aggregator.test.ts`
- [x] T009 [P] [US1] Integration test verifying multi-dimensional filtering (category, actor, date range) in `packages/timeline-engine/tests/filter.test.ts`

### Implementation for User Story 1
- [x] T010 [US1] Implement source collectors for version history, audit logs, review cycles, and proposals in `packages/timeline-engine/src/collectors/`
- [x] T011 [US1] Implement `TimelineAggregator` correlating cross-references (`proposalId`, `cycleId`, `targetVersion`) into unified milestones in `packages/timeline-engine/src/aggregator.ts`
- [x] T012 [US1] Implement multi-dimensional filtering (`TimelineFilterEvaluator`) in `packages/timeline-engine/src/filter-evaluator.ts`
- [x] T013 [US1] Implement CLI milestone listing command `sitespec timeline list` in `packages/timeline-visualizer/src/cli/timeline-list.ts`

**Checkpoint**: User Story 1 complete — milestones across all systems are unified and queryable via CLI and API.

---

## Phase 4: User Story 2 - Point-in-Time Milestone Inspection & Time-Travel Scrubbing (Priority: P1)

**Goal**: Enable deterministic point-in-time retrieval of specification and blueprint snapshots corresponding to any historical milestone.

**Independent Test**: Select a historical milestone (e.g. revision 2 prior to a proposal application), call `SnapshotReconstructor.reconstructSnapshot(milestoneId)`, and assert the reconstructed specification and blueprint data match the exact snapshot at that milestone.

### Tests for User Story 2
- [x] T014 [P] [US2] Unit test for deterministic snapshot reconstruction from version commits and proposal dry-runs in `packages/timeline-engine/tests/snapshot-reconstructor.test.ts`
- [x] T015 [P] [US2] Integration test verifying point-in-time blueprint extraction in `packages/timeline-engine/tests/point-in-time.test.ts`

### Implementation for User Story 2
- [x] T016 [US2] Implement `SnapshotReconstructor` integrating with `@sitespec/version-history` and proposal appliers in `packages/timeline-engine/src/snapshot-reconstructor.ts`
- [x] T017 [US2] Implement snapshot caching for fast sequential scrubbing in `packages/timeline-engine/src/snapshot-cache.ts`
- [x] T018 [US2] Implement CLI milestone inspection command `sitespec timeline inspect <milestoneId>` in `packages/timeline-visualizer/src/cli/timeline-inspect.ts`

**Checkpoint**: User Stories 1 & 2 complete — stakeholders can scrub through project memory and inspect historical snapshots at will.

---

## Phase 5: User Story 3 - Decision Intelligence & Attribution Deep-Dive (Priority: P2)

**Goal**: Answer *"Why does this blueprint element exist and who approved it?"* by tracing an element JSON pointer back to originating prompts, change rationale, comments, and approval gates.

**Independent Test**: Query the provenance of a specific element (e.g. `/routes/careers` or a specific ACF content field) and assert that the returned `DecisionProvenance` object accurately contains the AI proposal prompt, rationale, review comments, and approver identity.

### Tests for User Story 3
- [x] T019 [P] [US3] Unit test for element-level decision provenance resolution by RFC 6901 pointer in `packages/timeline-engine/tests/provenance.test.ts`
- [x] T020 [P] [US3] Integration test asserting full attribution chain (prompt $\rightarrow$ rationale $\rightarrow$ comments $\rightarrow$ approver) in `packages/timeline-engine/tests/decision-intelligence.test.ts`

### Implementation for User Story 3
- [x] T021 [US3] Implement pointer path matching and historical modification scanner in `packages/timeline-engine/src/provenance-matcher.ts`
- [x] T022 [US3] Implement `DecisionProvenanceService` assembling the attribution bundle in `packages/timeline-engine/src/provenance-service.ts`
- [x] T023 [US3] Implement CLI provenance command `sitespec timeline why <elementPath>` in `packages/timeline-visualizer/src/cli/timeline-why.ts`

**Checkpoint**: User Story 3 complete — complete organizational provenance and decision intelligence can be queried for any blueprint element.

---

## Phase 6: User Story 4 - Multi-Milestone Diff & Evolution Analysis (Priority: P2)

**Goal**: Compare any two arbitrary milestones on the timeline (e.g. `SiteSpec v1` vs `SiteSpec v3`), computing structured semantic diffs categorized by domain layer.

**Independent Test**: Pass milestone ID A and milestone ID B to `MilestoneComparator.compareMilestones()`, and assert that the returned `MilestoneComparison` correctly categorizes additions, modifications, and deletions across Information Architecture, Content Models, and Design Tokens.

### Tests for User Story 4
- [x] T024 [P] [US4] Unit test for multi-milestone evolution comparison in `packages/timeline-engine/tests/milestone-comparator.test.ts`
- [x] T025 [P] [US4] Integration test verifying domain layer diff grouping in `packages/timeline-engine/tests/evolution-diff.test.ts`

### Implementation for User Story 4
- [x] T026 [US4] Implement `MilestoneComparator` integrating with `@sitespec/diff-engine` and `@sitespec/blueprint-diff` in `packages/timeline-engine/src/milestone-comparator.ts`
- [x] T027 [US4] Implement evolution summary generator (total additions, deletions, breaking change count) in `packages/timeline-engine/src/evolution-summary.ts`
- [x] T028 [US4] Implement CLI milestone comparison command `sitespec timeline compare <id1> <id2>` in `packages/timeline-visualizer/src/cli/timeline-compare.ts`

**Checkpoint**: User Story 4 complete — multi-milestone evolution diffing is live and accessible.

---

## Phase 7: User Story 5 - Interactive HTML Visualizer View & CLI Router (Priority: P3)

**Goal**: Integrate the Timeline Explorer into `@sitespec/blueprint-visualizer` as a registered view (`renderTimelineViewer`) and connect all timeline commands to the primary CLI router.

**Independent Test**: Run `sitespec visualize --view timeline` and verify that the HTML timeline track, interactive scrubber, milestone filter controls, and provenance drawers render cleanly and execute without client errors.

### Tests for User Story 7
- [x] T029 [P] [US5] Unit test for HTML timeline component rendering and client script generation in `packages/timeline-visualizer/tests/timeline-view.test.ts`
- [x] T030 [P] [US5] Integration test verifying `globalRegistry.register('timeline', ...)` in `packages/timeline-visualizer/tests/visualizer-registry.test.ts`

### Implementation for User Story 7
- [x] T031 [US5] Implement interactive HTML timeline track and milestone card renderer in `packages/timeline-visualizer/src/renderers/timeline-view.ts`
- [x] T032 [US5] Implement Decision Intelligence side-drawer renderer in `packages/timeline-visualizer/src/renderers/provenance-card.ts`
- [x] T033 [US5] Implement Milestone evolution comparison diff renderer in `packages/timeline-visualizer/src/renderers/comparison-view.ts`
- [x] T034 [US5] Register `"timeline"` view in `globalRegistry` within `@sitespec/blueprint-visualizer` in `packages/timeline-visualizer/src/index.ts`
- [x] T035 [US5] Wire all timeline subcommands into main CLI router in `src/cli/sitespec.ts`

**Checkpoint**: User Story 5 complete — interactive web visualizer and CLI interface provide complete temporal navigation.

---

## Phase 8: Polish & Cross-Cutting Integration

**Purpose**: System-wide integration verification, end-to-end quickstart test, and documentation.

- [x] T036 [Polish] Create comprehensive end-to-end quickstart test validating CLI walkthrough and visualizer rendering in `tests/e2e/timeline-quickstart.test.ts`
- [x] T037 [P] [Polish] Author comprehensive usage and architecture documentation in `docs/timeline-explorer-guide.md`
- [x] T038 [Polish] Run full workspace build, linter, and complete test suite across all packages

---

## Dependencies & Execution Order

### Phase Dependencies
- **Setup (Phase 1)**: Can start immediately.
- **Foundational (Phase 2)**: Depends on Setup (Phase 1) — **BLOCKS all user stories**.
- **User Stories (Phase 3+)**:
  - **US1 (P1 - Milestone Aggregator)**: Can start after Foundational.
  - **US2 (P1 - Snapshot Reconstruction)**: Depends on US1.
  - **US3 (P2 - Decision Provenance)**: Depends on US1.
  - **US4 (P2 - Milestone Evolution Diffing)**: Depends on US1 & US2.
  - **US5 (P3 - Visualizer View & CLI Router)**: Depends on US1, US2, US3, US4.
- **Polish (Phase 8)**: Depends on all user stories.

---

## Implementation Strategy: Vertical Slice Validation

1. **Slice 1 (The First Milestone - Temporal Memory)**:
   $$\text{Versions + Audit + Reviews + Proposals} \longrightarrow \text{Timeline Aggregator} \longrightarrow \text{CLI List \& Inspect}$$
   - Completes Phases 1, 2, 3, and 4.
   - Proves that disparate project streams can be correlated and reconstructed at any point in time.
2. **Slice 2 (Decision Intelligence & Evolution)**:
   - Completes Phase 5 (provenance tracing) and Phase 6 (evolution diffing).
   - Answers *Why* an element exists and compares structural drift over time.
3. **Slice 3 (Visual Scrubbing & Polish)**:
   - Completes Phase 7 (interactive HTML visualizer) and Phase 8 (E2E quickstart & docs).
   - Delivers the complete Specification Timeline Explorer.
