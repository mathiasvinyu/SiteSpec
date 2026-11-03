# Tasks: AI Project Analyst v1

**Input**: Design documents from `/specs/007-ai-project-analyst-v1/`
**Prerequisites**: [plan.md](./plan.md) (required), [spec.md](./spec.md) (required for user stories), [research.md](./research.md), [data-model.md](./data-model.md), [contracts/analyst-services.ts](./contracts/analyst-services.ts), [quickstart.md](./quickstart.md)

**Tests**: Includes targeted Vitest suites for each analyzer, service, and CLI command to verify accuracy, determinism, and constitutional compliance.

**Organization**: Tasks are grouped by user story to enable independent implementation and testing of each story.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: Can run in parallel (different files, no dependencies)
- **[Story]**: Which user story this task belongs to (e.g., US1, US2, US3)
- Include exact file paths in descriptions

---

## Phase 1: Setup (Shared Infrastructure)

**Purpose**: Package initialization and monorepo structure setup for `project-analyst-core` and `cli-analyst`

- [x] T001 Initialize `packages/project-analyst-core` with `package.json` and `tsconfig.json`
- [x] T002 [P] Initialize `packages/cli-analyst` with `package.json` and `tsconfig.json`
- [x] T003 Configure package exports and Vitest script configurations in root `package.json`

---

## Phase 2: Foundational (Blocking Prerequisites)

**Purpose**: Shared core types, Zod schemas, context bundlers, and citation infrastructure that all analyst capabilities depend upon

**⚠️ CRITICAL**: Must complete before any user story implementation begins

- [x] T004 Implement shared domain types and enums in `packages/project-analyst-core/src/types.ts`
- [x] T005 [P] Implement Zod schemas for query, response, and reports in `packages/project-analyst-core/src/schemas.ts`
- [x] T006 Implement source citation generator in `packages/project-analyst-core/src/context/citation-builder.ts`
- [x] T007 [P] Implement unified context bundle compiler in `packages/project-analyst-core/src/context/context-bundler.ts`
- [x] T008 Implement deterministic project analyzer aggregator in `packages/project-analyst-core/src/services/deterministic-analyzer.ts`
- [x] T009 [P] Implement terminal output formatter and tables in `packages/cli-analyst/src/formatters/terminal-formatter.ts`

**Checkpoint**: Foundation ready — user story implementation can proceed in parallel

---

## Phase 3: User Story 1 - Structural Architecture & Rationale Inquiries (Priority: P1) 🎯 MVP

**Goal**: Enable users to ask *"Why is this project structured this way?"* and receive architectural explanations synthesized directly from canonical specifications, blueprint layouts, and documented design principles.

**Independent Test**: Execute `sitespec analyst ask "Why is this project structured this way?"` against a project specification and verify synthesized rationale with direct citations to specification nodes and constitution principles.

### Tests for User Story 1
- [x] T010 [P] [US1] Unit test for architecture reasoning and citation extraction in `packages/project-analyst-core/tests/architecture-analyzer.test.ts`
- [x] T011 [P] [US1] Integration test for architecture Q&A in `packages/project-analyst-core/tests/project-analyst-service.test.ts`

### Implementation for User Story 1
- [x] T012 [P] [US1] Implement architecture structure analyzer in `packages/project-analyst-core/src/analyzers/architecture-analyzer.ts`
- [x] T013 [US1] Implement core Project Analyst service and Q&A router in `packages/project-analyst-core/src/services/project-analyst-service.ts`
- [x] T014 [US1] Implement `sitespec analyst ask` command handler in `packages/cli-analyst/src/commands/ask-command.ts`
- [x] T015 [US1] Integrate `analyst` command group into CLI entrypoint in `src/cli/sitespec.ts`

**Checkpoint**: User Story 1 delivers MVP! Users can ask architectural questions and receive cited answers.

---

## Phase 4: User Story 2 - Recent Activity & Change Intelligence (Priority: P1)

**Goal**: Enable users to ask *"What changed recently?"* or run `sitespec analyst changes` to get a structured summary of additions, modifications, removals, and recent approvals across diffs and milestones.

**Independent Test**: Run `sitespec analyst changes` on a project with historical revisions and verify output groups by component, author, diff type, and approval status.

### Tests for User Story 2
- [x] T016 [P] [US2] Unit test for recent changes aggregator in `packages/project-analyst-core/tests/recent-changes-analyzer.test.ts`
- [x] T017 [P] [US2] CLI integration test for `sitespec analyst changes` in `packages/cli-analyst/tests/changes-command.test.ts`

### Implementation for User Story 2
- [x] T018 [P] [US2] Implement recent change aggregator utilizing `@sitespec/timeline-engine` and `@sitespec/diff-engine` in `packages/project-analyst-core/src/analyzers/recent-changes-analyzer.ts`
- [x] T019 [US2] Wire change intelligence into `ProjectAnalystService` in `packages/project-analyst-core/src/services/project-analyst-service.ts`
- [x] T020 [US2] Implement `sitespec analyst changes` command in `packages/cli-analyst/src/commands/changes-command.ts`

**Checkpoint**: User Stories 1 and 2 functional. Architecture rationale and change intelligence both operational.

---

## Phase 5: User Story 3 - Business Objective Traceability & Coverage Audit (Priority: P2)

**Goal**: Identify which business objectives defined in the specification remain unsupported, partially supported, or fully satisfied by pages, sections, or components.

**Independent Test**: Run `sitespec analyst objectives` on a specification with mapped and unmapped business goals and verify coverage percentages and gap explanations.

### Tests for User Story 3
- [x] T021 [P] [US3] Unit test for business objective coverage matrix in `packages/project-analyst-core/tests/objective-coverage-analyzer.test.ts`

### Implementation for User Story 3
- [x] T022 [P] [US3] Implement objective coverage analyzer traversing specification requirements and blueprint pages in `packages/project-analyst-core/src/analyzers/objective-coverage-analyzer.ts`
- [x] T023 [US3] Wire objective coverage into `ProjectAnalystService` and `DeterministicAnalyzer` in `packages/project-analyst-core/src/services/project-analyst-service.ts`
- [x] T024 [US3] Implement `sitespec analyst objectives` command in `packages/cli-analyst/src/commands/objectives-command.ts`

**Checkpoint**: Business goals can be audited against concrete specification models.

---

## Phase 6: User Story 4 - Governance, Workflow Blockers & Approval Tracking (Priority: P2)

**Goal**: Track pending approval cycles, missing sign-offs, and blocking unresolved review comments to highlight workflow bottlenecks.

**Independent Test**: Run `sitespec analyst blocked` on a project with open review cycles and verify blocked items, pending roles, days pending, and blocking comments are reported accurately.

### Tests for User Story 4
- [x] T025 [P] [US4] Unit test for blocked approval analyzer in `packages/project-analyst-core/tests/blocked-approval-analyzer.test.ts`

### Implementation for User Story 4
- [x] T026 [P] [US4] Implement blocked approval analyzer reading from `@sitespec/review-workflow` and `@sitespec/review-comments` in `packages/project-analyst-core/src/analyzers/blocked-approval-analyzer.ts`
- [x] T027 [US4] Wire blocked approvals into `ProjectAnalystService` and `DeterministicAnalyzer` in `packages/project-analyst-core/src/services/project-analyst-service.ts`
- [x] T028 [US4] Implement `sitespec analyst blocked` command in `packages/cli-analyst/src/commands/blocked-command.ts`

**Checkpoint**: Stakeholders can instantly identify governance blockers and stalled approval gates.

---

## Phase 7: User Story 5 - Data Hygiene & Unused Entity Detection (Priority: P3)

**Goal**: Detect orphaned content models, unused fields, and unreferenced components across specifications and blueprints.

**Independent Test**: Run `sitespec analyst unused` on a project containing both referenced and orphaned entities and verify 100% precision with zero false positives.

### Tests for User Story 5
- [x] T029 [P] [US5] Unit test for unused entity detection in `packages/project-analyst-core/tests/unused-entity-analyzer.test.ts`

### Implementation for User Story 5
- [x] T030 [P] [US5] Implement referential graph scanner for content models, fields, and components in `packages/project-analyst-core/src/analyzers/unused-entity-analyzer.ts`
- [x] T031 [US5] Wire unused entity detection into `ProjectAnalystService` and `DeterministicAnalyzer` in `packages/project-analyst-core/src/services/project-analyst-service.ts`
- [x] T032 [US5] Implement `sitespec analyst unused` command in `packages/cli-analyst/src/commands/unused-command.ts`

**Checkpoint**: Data hygiene audits identify unused models, fields, and components.

---

## Phase 8: User Story 6 - Risk Assessment & Complexity Analysis (Priority: P3)

**Goal**: Calculate multi-factor risk scores across specification areas based on churn frequency, review contention, and structural complexity.

**Independent Test**: Run `sitespec analyst risks` on a project with varying churn and discussion density and verify risk indicators (Low, Medium, High) with actionable mitigation guidance.

### Tests for User Story 6
- [x] T033 [P] [US6] Unit test for multi-factor risk assessment in `packages/project-analyst-core/tests/risk-assessment-analyzer.test.ts`

### Implementation for User Story 6
- [x] T034 [P] [US6] Implement multi-factor risk scorer in `packages/project-analyst-core/src/analyzers/risk-assessment-analyzer.ts`
- [x] T035 [US6] Wire risk assessment into `ProjectAnalystService` and `DeterministicAnalyzer` in `packages/project-analyst-core/src/services/project-analyst-service.ts`
- [x] T036 [US6] Implement `sitespec analyst risks` command in `packages/cli-analyst/src/commands/risks-command.ts`

**Checkpoint**: Project risks and complexity hotspots are quantified and surfaced.

---

## Phase 9: Polish & Cross-Cutting Concerns

**Purpose**: End-to-end validation, documentation, and build integration

- [x] T037 [P] Export all public modules from `packages/project-analyst-core/src/index.ts` and `packages/cli-analyst/src/index.ts`
- [x] T038 Verify package compilation across all packages with `npm run build`
- [x] T039 Execute full Vitest suite across all analyst tests with `npx vitest run packages/project-analyst-core`
- [x] T040 Validate end-to-end quickstart scenarios in `specs/007-ai-project-analyst-v1/quickstart.md`

---

## Dependencies & Execution Order

### Phase Dependencies
- **Setup (Phase 1)**: Can start immediately.
- **Foundational (Phase 2)**: Depends on Phase 1. Blocks all user stories.
- **User Story 1 (Phase 3 - P1)**: Depends on Phase 2. Forms the core MVP.
- **User Story 2 (Phase 4 - P1)**: Depends on Phase 2. Can run parallel to or following US1.
- **User Stories 3 & 4 (Phases 5 & 6 - P2)**: Depend on Phase 2.
- **User Stories 5 & 6 (Phases 7 & 8 - P3)**: Depend on Phase 2.
- **Polish (Phase 9)**: Runs after desired user stories are implemented.

### Parallel Opportunities
- Within Phase 1: T001 and T002 can run in parallel.
- Within Phase 2: T005, T007, and T009 can run in parallel.
- Across User Stories: Once Phase 2 is complete, test tasks (T010, T016, T021, T025, T029, T033) and individual analyzers can run in parallel across files.

---

## Implementation Strategy

### MVP First (User Story 1)
1. Complete Setup (Phase 1) + Foundational (Phase 2).
2. Complete User Story 1 (Phase 3).
3. Validate `sitespec analyst ask "Why is this project structured this way?"`.
4. Proceed incrementally through US2 (Change Intelligence), US3 (Objectives), US4 (Governance Blockers), US5 (Unused Entities), and US6 (Risks).
