# Tasks: Blueprint Diff Viewer v1

**Input**: Design documents from `specs/003-blueprint-diff-viewer-v1/`  
**Prerequisites**: `plan.md`, `spec.md`, `research.md`, `data-model.md`, `contracts/diff-contracts.md`, `quickstart.md`

## Organization: Tasks by User Story & Phase

- **[P]**: Tasks that can run in parallel (different packages/files, no shared mutation)
- **[Story]**: Mapped to User Stories from `spec.md`:
  - **US1**: Semantic Diff Engine & Change Classification (P1 - MVP Core)
  - **US2**: Downstream Impact Analysis Engine (P1)
  - **US3**: Visual Diff Viewers for Blueprints & SiteSpec (P2)
  - **US4**: Version Timeline & Change Summary Generator (P2)
  - **US5**: CLI & Integrated Tooling Experience (P3)

---

## Phase 1: Setup & Monorepo Packages Scaffolding

**Purpose**: Create project directory structures and package.json configurations for all 5 new packages.

- [x] T001 [P] Create `packages/diff-engine` with `package.json` and `tsconfig.json`
- [x] T002 [P] Create `packages/change-analysis` with `package.json` and `tsconfig.json`
- [x] T003 [P] Create `packages/impact-analysis` with `package.json` and `tsconfig.json`
- [x] T004 [P] Create `packages/version-history` with `package.json` and `tsconfig.json`
- [x] T005 [P] Create `packages/blueprint-diff` with `package.json` and `tsconfig.json`
- [x] T006 Update root `package.json` and `tsconfig.json` project references to include new packages

---

## Phase 2: Foundational Types & Base Diff Engine

**Purpose**: Establish shared TypeScript types and core structural diffing infrastructure.

- [x] T007 Define change classification and diff models in `packages/change-analysis/src/types.ts`
- [x] T008 [P] Define impact analysis models in `packages/impact-analysis/src/types.ts`
- [x] T009 [P] Define version history and validation delta models in `packages/version-history/src/types.ts`
- [x] T010 [P] Define blueprint diff report models in `packages/blueprint-diff/src/types.ts`
- [x] T011 Implement core deep structural diff utility in `packages/diff-engine/src/structural-diff.ts`
- [x] T012 Implement entity matching & identity correlation heuristic in `packages/diff-engine/src/identity-matcher.ts`

**Checkpoint**: Core data contracts and structural comparator ready.

---

## Phase 3: User Story 1 - Semantic Diff Engine & Change Classification (Priority: P1) 🎯 MVP

**Goal**: Compare two blueprint revisions with accurate semantic classification (`ADDED`, `REMOVED`, `MODIFIED`, `MOVED`, `RENAMED`).

### Tests for User Story 1
- [x] T013 [P] [US1] Unit test for structural diffing & identity matching in `tests/diff-engine/diff-engine.test.ts`
- [x] T014 [P] [US1] Unit test for change classification (`ADDED`, `REMOVED`, `MODIFIED`, `MOVED`, `RENAMED`) in `tests/change-analysis/classifier.test.ts`
- [x] T015 [P] [US1] Determinism & large specification stress test in `tests/diff-engine/determinism.test.ts`

### Implementation for User Story 1
- [x] T016 [US1] Implement semantic classifier for Business Profiles in `packages/change-analysis/src/classifiers/business-classifier.ts`
- [x] T017 [P] [US1] Implement semantic classifier for Architecture Blueprints in `packages/change-analysis/src/classifiers/architecture-classifier.ts`
- [x] T018 [P] [US1] Implement semantic classifier for Content Models in `packages/change-analysis/src/classifiers/content-classifier.ts`
- [x] T019 [P] [US1] Implement semantic classifier for Design Systems in `packages/change-analysis/src/classifiers/design-classifier.ts`
- [x] T020 [US1] Implement Unified `DiffEngine` orchestration in `packages/diff-engine/src/diff-engine.ts` and export from `packages/diff-engine/src/index.ts`
- [x] T021 [US1] Export `ChangeClassifier` and utilities from `packages/change-analysis/src/index.ts`

**Checkpoint**: US1 complete. Any two blueprint files can be compared into a deterministic `ChangeSet`.

---

## Phase 4: User Story 2 - Downstream Impact Analysis Engine (Priority: P1)

**Goal**: Analyze `ChangeSet` to predict downstream consequences on ACF, WPGraphQL, Astro templates, navigation, and global styles.

### Tests for User Story 2
- [x] T022 [P] [US2] Unit tests for impact rule evaluation in `tests/impact-analysis/impact-rules.test.ts`
- [x] T023 [P] [US2] Integration test for full SiteSpec downstream blast-radius analysis in `tests/impact-analysis/blast-radius.test.ts`

### Implementation for User Story 2
- [x] T024 [P] [US2] Implement Content Model downstream impact rules (ACF, WPGraphQL, Astro fetching) in `packages/impact-analysis/src/rules/content-impact-rules.ts`
- [x] T025 [P] [US2] Implement Architecture & Navigation impact rules in `packages/impact-analysis/src/rules/architecture-impact-rules.ts`
- [x] T026 [P] [US2] Implement Design Token & Component impact rules in `packages/impact-analysis/src/rules/design-impact-rules.ts`
- [x] T027 [P] [US2] Implement Business Traceability impact rules in `packages/impact-analysis/src/rules/business-impact-rules.ts`
- [x] T028 [US2] Implement `ImpactAnalyzer` engine in `packages/impact-analysis/src/impact-analyzer.ts` and export in `packages/impact-analysis/src/index.ts`

**Checkpoint**: US2 complete. Downstream blast-radius and breaking changes are flagged with severity levels.

---

## Phase 5: User Story 4 - Version Timeline & Change Summary Generator (Priority: P2)

**Goal**: Manage version snapshots, compute before/after validation health delta, and generate human-readable executive summaries.

### Tests for User Story 4
- [x] T029 [P] [US4] Unit test for version timeline resolution and snapshot loading in `tests/version-history/version-history.test.ts`
- [x] T030 [P] [US4] Unit test for validation delta tracking and executive summary generation in `tests/change-analysis/summary-generator.test.ts`

### Implementation for User Story 4
- [x] T031 [US4] Implement `SummaryGenerator` in `packages/change-analysis/src/summary-generator.ts`
- [x] T032 [US4] Implement `ValidationDeltaTracker` in `packages/version-history/src/validation-delta.ts`
- [x] T033 [US4] Implement `VersionTimelineService` for disk and Git revisions in `packages/version-history/src/version-history.ts` and export from `packages/version-history/src/index.ts`

**Checkpoint**: US4 complete. Executive summaries and validation deltas are automatically generated.

---

## Phase 6: User Story 3 - Visual Diff Viewers for Blueprints & SiteSpec (Priority: P2)

**Goal**: Provide rich visual diff views for Architecture (Tree Diff), Content Model (Entity & Field Diff), Design System (Token Swatch Diff), and complete SiteSpec.

### Tests for User Story 3
- [x] T034 [P] [US3] Component test for visual diff rendering in `tests/blueprint-diff/renderers.test.ts`
- [x] T035 [P] [US3] Snapshot test for standalone HTML diff report bundle in `tests/blueprint-diff/html-report.test.ts`

### Implementation for User Story 3
- [x] T036 [P] [US3] Implement Architecture Diff Viewer component (Page tree & navigation diffs) in `packages/blueprint-diff/src/viewers/architecture-diff-viewer.ts`
- [x] T037 [P] [US3] Implement Content Model Diff Viewer component (Entity & Field diffs) in `packages/blueprint-diff/src/viewers/content-diff-viewer.ts`
- [x] T038 [P] [US3] Implement Design System Diff Viewer component (Token shifts & color swatches) in `packages/blueprint-diff/src/viewers/design-diff-viewer.ts`
- [x] T039 [P] [US3] Implement SiteSpec Diff Viewer & Tabbed Container in `packages/blueprint-diff/src/viewers/sitespec-diff-viewer.ts`
- [x] T040 [US3] Implement Standalone HTML report exporter in `packages/blueprint-diff/src/html-report-generator.ts` and export unified API in `packages/blueprint-diff/src/index.ts`

**Checkpoint**: US3 complete. Interactive HTML diff reports and visual viewers render blueprint comparisons cleanly.

---

## Phase 7: User Story 5 - CLI & Integrated Tooling Experience (Priority: P3)

**Goal**: Wire `sitespec diff` and `sitespec history` commands into the unified CLI with terminal formatting, summary output, and HTML export options.

### Tests for User Story 5
- [x] T041 [US5] CLI command execution test in `tests/cli/diff-command.test.ts`

### Implementation for User Story 5
- [x] T042 [US5] Implement terminal color formatter for diffs & impact summaries in `packages/blueprint-diff/src/terminal-formatter.ts`
- [x] T043 [US5] Create `diff` CLI command handler in `packages/cli-commands/src/diff-command.ts`
- [x] T044 [US5] Register `diff` command in CLI router `packages/cli/src/cli.ts` (or `packages/cli-orchestration`)
- [x] T045 [US5] Provide example comparison fixture blueprints in `examples/diff-demo/`

---

## Phase 8: Polish, Verification & Quickstart Run

**Purpose**: Verify end-to-end flow, run all tests, and validate quickstart guide.

- [x] T046 Run full test suite (`npm run test` or `npx vitest run`) and verify 100% pass rate
- [x] T047 Validate `quickstart.md` execution flow with demo specifications
- [x] T048 Update README.md and ROADMAP.md reflecting Blueprint Diff Viewer v1 completion
