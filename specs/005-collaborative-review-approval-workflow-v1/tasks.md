---
description: "Task list for Collaborative Review & Approval Workflow v1"
---

# Tasks: Collaborative Review & Approval Workflow v1

**Input**: Design documents from `specs/005-collaborative-review-approval-workflow-v1/` (`spec.md`, `plan.md`, `research.md`, `data-model.md`, `contracts/governance-services.ts`, `quickstart.md`).  
**Prerequisites**: `plan.md` (architecture & monorepo packages), `spec.md` (user stories P1–P3), `constitution.md` ("The Specification Is The Product", human review before generation).  
**Organization**: Tasks are structured by user story and vertical slices to ensure that the core review workflow is testable and functional early (Blueprint $\rightarrow$ Review Request $\rightarrow$ Assign Reviewer $\rightarrow$ Approve) before advanced collaboration layers are attached.

## Format: `[ID] [P?] [Story] Description`
- **[P]**: Can run in parallel (different files, no dependencies)
- **[Story]**: User story mapping (`[US1]` through `[US7]`, `[Setup]`, `[Foundation]`, `[Polish]`)
- Explicit package paths are included for every task.

---

## Phase 1: Setup (Monorepo Infrastructure)

**Purpose**: Initialize the 5 dedicated governance packages and tooling in the monorepo.

- [x] T001 [Setup] Initialize package structure for `packages/governance-model` with `package.json` and `tsconfig.json`
- [x] T002 [Setup] Initialize package structure for `packages/review-comments` with `package.json` and `tsconfig.json`
- [x] T003 [Setup] Initialize package structure for `packages/approval-engine` with `package.json` and `tsconfig.json`
- [x] T004 [Setup] Initialize package structure for `packages/audit-trail` with `package.json` and `tsconfig.json`
- [x] T005 [Setup] Initialize package structure for `packages/review-workflow` with `package.json` and `tsconfig.json`
- [x] T006 [P] [Setup] Configure root workspace dependencies and Vitest configs for governance packages

---

## Phase 2: Foundational (Blocking Prerequisites)

**Purpose**: Core domain schemas, enumerations, type definitions, and persistence scaffolding required by all workflow stories.

**⚠️ CRITICAL**: No user story implementation can begin until this phase is complete.

- [x] T007 [P] [Foundation] Implement core enumerations (`WorkflowState`, `ReviewerRole`, `TargetType`, `FeedbackType`, `FeedbackStatus`, `ApprovalStrategy`, `GateType`, `GateStatus`, `GovernanceEventType`) in `packages/governance-model/src/enums.ts`
- [x] T008 [P] [Foundation] Implement TypeScript interfaces and Zod validation schemas for `ReviewAssignment`, `FeedbackItem`, `ApprovalDecision`, `ApprovalGate`, and `ReviewCycle` in `packages/governance-model/src/schemas.ts`
- [x] T009 [Foundation] Implement state transition validation guards and invalid transition rejection in `packages/governance-model/src/guards.ts`
- [x] T010 [Foundation] Export public API and validation helpers in `packages/governance-model/src/index.ts`
- [x] T011 [Foundation] Unit tests for governance models, Zod validation, and state transition guards in `packages/governance-model/tests/guards.test.ts`
- [x] T012 [P] [Foundation] Implement filesystem storage utilities for `.sitespec/governance/cycles/` and `.sitespec/governance/policy.json` in `packages/review-workflow/src/store/cycle-store.ts`

**Checkpoint**: Foundation ready — core governance domain models and storage primitives are fully tested.

---

## Phase 3: User Story 1 - Review Workflow & Decision Transitions (Priority: P1) 🎯 MVP Core

**Goal**: Deliver the primary state machine engine allowing blueprints and SiteSpecs to enter review, transition across states, and record decisions cleanly.

**Independent Test**: Initialize an artefact review session in `Draft`, request review, transition to `In Review`, submit a change request (`Changes Requested`), revise back to `In Review`, and record final `Approved` or `Rejected` states with transition guards preventing invalid jumps.

### Tests for User Story 1
- [x] T013 [P] [US1] Unit test for workflow lifecycle transitions (`Draft` $\rightarrow$ `In Review` $\rightarrow$ `Approved` / `Rejected` / `Archived`) in `packages/review-workflow/tests/state-machine.test.ts`
- [x] T014 [P] [US1] Integration test verifying invalid jumps and transition guards are strictly blocked in `packages/review-workflow/tests/workflow-engine.test.ts`

### Implementation for User Story 1
- [x] T015 [US1] Implement core `StateMachine` engine in `packages/review-workflow/src/state-machine.ts`
- [x] T016 [US1] Implement `ReviewWorkflowEngine.createCycle` and lifecycle transition methods (`submitForReview`, `archiveCycle`) in `packages/review-workflow/src/workflow-engine.ts`
- [x] T017 [US1] Implement automatic invalidation guard detecting mid-review specification modifications in `packages/review-workflow/src/guards/spec-invalidation.ts`
- [x] T018 [US1] Implement CLI command `sitespec review create` and `sitespec review show` in `packages/review-workflow/src/cli/review-command.ts`

**Checkpoint**: User Story 1 complete — artefacts can be initiated into review cycles and transition across states deterministically.

---

## Phase 4: User Story 2 - Granular Reviewer Roles & Permission Enforcement (Priority: P1)

**Goal**: Establish role-based governance boundaries across Author, Reviewer, Approver, Observer, and Administrator so non-approvers cannot approve artefacts and authors cannot approve their own work.

**Independent Test**: Assign actors to each role, attempt each governance action (`SubmitForReview`, `Comment`, `RequestChanges`, `Approve`, `Override`, `Archive`), and assert authorization failures for unauthorized roles.

### Tests for User Story 2
- [x] T019 [P] [US2] Unit test for capability matrix and access validator in `packages/governance-model/tests/permissions.test.ts`
- [x] T020 [P] [US2] Integration test verifying role enforcement during workflow execution in `packages/review-workflow/tests/role-enforcement.test.ts`

### Implementation for User Story 2
- [x] T021 [US2] Define granular permission matrix and action capabilities in `packages/governance-model/src/permissions.ts`
- [x] T022 [US2] Implement `PermissionValidator` service checking actor permissions before dispatching transitions in `packages/review-workflow/src/permission-validator.ts`
- [x] T023 [US2] Implement assignment manager (`assignStakeholder`, `removeStakeholder`, `listAssignments`) in `packages/review-workflow/src/assignment-manager.ts`
- [x] T024 [US2] Implement review queue query service (`getPendingReviewsForActor`) in `packages/review-workflow/src/review-queue.ts`
- [x] T025 [US2] Update CLI command `sitespec review assign` and `sitespec review list --assigned-to` in `packages/review-workflow/src/cli/review-command.ts`

**Checkpoint**: User Stories 1 & 2 complete — review cycles enforce strict stakeholder assignments and permission barriers.

---

## Phase 5: User Story 3 - Targeted Blueprint Element Comments & Feedback (Priority: P2)

**Goal**: Provide contextual threaded feedback (`Comment`, `Question`, `Approval Note`, `Change Request`) anchored to specific blueprint elements via RFC 6901 JSON pointers, tracking resolution statuses.

**Independent Test**: Attach feedback items to blueprint element paths, transition change request from `Open` to `Addressed` to `Resolved`, and verify that open change requests block approval transitions.

### Tests for User Story 3
- [x] T026 [P] [US3] Unit test for RFC 6901 pointer resolution and element anchoring in `packages/review-comments/tests/element-pointer.test.ts`
- [x] T027 [P] [US3] Integration test for threaded comments and change request resolution lifecycle in `packages/review-comments/tests/comments-service.test.ts`

### Implementation for User Story 3
- [x] T028 [P] [US3] Implement RFC 6901 JSON pointer validator and element path normalizer in `packages/review-comments/src/element-pointer.ts`
- [x] T029 [US3] Implement filesystem-backed comments repository in `packages/review-comments/src/store/comment-store.ts`
- [x] T030 [US3] Implement `ReviewCommentsService` (`addFeedback`, `getFeedbackForCycle`, `updateFeedbackStatus`) in `packages/review-comments/src/comments-service.ts`
- [x] T031 [US3] Implement blocking check (`hasBlockingChangeRequests`) in `packages/review-comments/src/change-request-blocker.ts`
- [x] T032 [US3] Implement CLI command `sitespec review comment add|resolve|list` in `packages/review-workflow/src/cli/review-comment-command.ts`

**Checkpoint**: User Story 3 complete — reviewers can anchor feedback and change requests to specific blueprint schema paths.

---

## Phase 6: User Story 4 - Multi-Stage Blueprint Approval Gates (Priority: P2)

**Goal**: Enforce sequential staged approval gates (`Architecture Approved` $\rightarrow$ `Content Approved` $\rightarrow$ `Design Approved` $\rightarrow$ `SiteSpec Approved`) and block downstream code generation until all gates pass.

**Independent Test**: Attempt to approve SiteSpec while Architecture gate is pending, assert failure; approve Architecture, Content, and Design sequentially, assert SiteSpec approval unlocks, and verify generation pipeline verifies gate satisfaction.

### Tests for User Story 4
- [x] T033 [P] [US4] Unit test for sequential gate dependency evaluator in `packages/approval-engine/tests/gate-evaluator.test.ts`
- [x] T034 [P] [US4] Integration test verifying generation lockout when gates are incomplete in `packages/approval-engine/tests/generation-guard.test.ts`

### Implementation for User Story 4
- [x] T035 [US4] Implement sequential staged gate definition and prerequisite dependency checker in `packages/approval-engine/src/gate-evaluator.ts`
- [x] T036 [US4] Implement gate decision recording (`recordDecision`) with content hash verification in `packages/approval-engine/src/approval-engine.ts`
- [x] T037 [US4] Implement `GenerationGuard` (`verifyGenerationEligibility`) in `packages/approval-engine/src/generation-guard.ts`
- [x] T038 [US4] Interlock generator and build pipeline: integrate `GenerationGuard` check into `packages/build-pipeline` and `@sitespec/cli` build commands
- [x] T039 [US4] Implement CLI command `sitespec approvals grant|reject|gates` in `packages/review-workflow/src/cli/approvals-command.ts`

**Checkpoint**: User Story 4 complete — sequential approval gates protect deterministic code generation from unapproved specs.

---

## Phase 7: User Story 5 - AI Refinement Change Proposal Review & Merge Flow (Priority: P2)

**Goal**: Bring AI Refinement Assistant proposals into the governance workflow, requiring structured diff review and approval before changes can be applied to canonical specifications.

**Independent Test**: Generate a `ChangeProposal` with diffs via AI Refinement Assistant, open a review cycle, record approvals, and assert that `Apply` is blocked until approved, then successfully commits a new revision via `@sitespec/version-history`.

### Tests for User Story 5
- [x] T040 [P] [US5] Integration test for Change Proposal review, diff inspection, and approval gate in `packages/review-workflow/tests/proposal-review.test.ts`
- [x] T041 [P] [US5] Integration test asserting unapproved proposals cannot be applied to canonical specs in `packages/review-workflow/tests/proposal-apply-guard.test.ts`

### Implementation for User Story 5
- [x] T042 [US5] Implement proposal review adapter wrapping `ChangeProposal` into a `ReviewCycle` in `packages/review-workflow/src/proposal-integration.ts`
- [x] T043 [US5] Integrate proposal diff inspection with `@sitespec/blueprint-diff` in proposal review view
- [x] T044 [US5] Interlock `approved-change-applier.ts`: require `ApprovalGate.status === 'Approved'` before applying proposal diffs to specifications
- [x] T045 [US5] Implement CLI workflow `sitespec review proposal <proposalId>` and `sitespec refine --review` in `packages/review-workflow/src/cli/proposal-review-command.ts`

**Checkpoint**: User Story 5 complete — AI Refinement Assistant proposals are 100% governed by human review workflows.

---

## Phase 8: User Story 6 - Immutable Audit Trail & Activity Timeline (Priority: P3)

**Goal**: Create an append-only, tamper-evident audit ledger recording every governance action (who, what, when, why) and generate structured activity timelines.

**Independent Test**: Perform review actions, verify ledger hashes and entries in `.sitespec/governance/audit-trail.jsonl`, run integrity verification, and assert Activity Timeline correctly summarizes milestones.

### Tests for User Story 6
- [x] T046 [P] [US6] Unit test for audit ledger append, hash chaining, and tamper detection in `packages/audit-trail/tests/ledger.test.ts`
- [x] T047 [P] [US6] Integration test for activity timeline aggregation from audit entries in `packages/audit-trail/tests/timeline.test.ts`

### Implementation for User Story 6
- [x] T048 [P] [US6] Implement append-only JSON Lines ledger with SHA-256 hash chaining in `packages/audit-trail/src/ledger.ts`
- [x] T049 [US6] Implement `AuditTrailService` (`recordAction`, `getHistory`, `verifyLedgerIntegrity`) in `packages/audit-trail/src/audit-service.ts`
- [x] T050 [US6] Implement `ActivityTimelineAggregator` mapping audit events to `ActivityMilestone[]` in `packages/audit-trail/src/timeline.ts`
- [x] T051 [US6] Wire audit recording into review state transitions, comment additions, and gate approvals
- [x] T052 [US6] Implement CLI command `sitespec review timeline` and `sitespec review audit-log` in `packages/review-workflow/src/cli/timeline-command.ts`

**Checkpoint**: User Story 6 complete — comprehensive auditability and activity timelines are live.

---

## Phase 9: User Story 7 - Configurable Approval Strategies & Notification Events (Priority: P3)

**Goal**: Support multiple approval strategies (`Single`, `Multi`, `Majority`, `Mandatory Approver`) and emit standardized notification events for downstream consumers.

**Independent Test**: Configure each strategy on review gates, verify approval thresholds trigger correctly, and assert corresponding notification events are emitted on the event bus.

### Tests for User Story 7
- [x] T053 [P] [US7] Unit tests for `SingleApproval`, `MultiApproval`, `MajorityApproval`, and `MandatoryApprover` in `packages/approval-engine/tests/strategies.test.ts`
- [x] T054 [P] [US7] Unit test for `GovernanceEventBus` publish/subscribe delivery in `packages/review-workflow/tests/event-bus.test.ts`

### Implementation for User Story 7
- [x] T055 [P] [US7] Implement approval strategy evaluators in `packages/approval-engine/src/strategies.ts`
- [x] T056 [P] [US7] Implement in-memory & file-backed `GovernanceEventBus` in `packages/review-workflow/src/event-bus.ts`
- [x] T057 [US7] Implement event notification publishers for `Review Requested`, `Approval Required`, `Changes Requested`, and `Approval Granted`
- [x] T058 [US7] Implement policy loader reading project-wide governance strategies from `.sitespec/governance/policy.json`
- [x] T059 [US7] Update CLI commands to output formatted notification summaries on terminal

**Checkpoint**: User Story 7 complete — governance strategies are fully configurable with real-time lifecycle event emissions.

---

## Phase 10: Polish & Cross-Cutting Integration

**Purpose**: System-wide integration, CLI wiring, regression suites, and documentation verification.

- [x] T060 [Polish] Wire all review and approval commands into main CLI router in `src/cli/sitespec.ts`
- [x] T061 [Polish] Verify quickstart walkthrough end-to-end against mock specifications in `tests/e2e/governance-quickstart.test.ts`
- [x] T062 [P] [Polish] Document governance schemas, CLI commands, and extension guides in `docs/governance-guide.md`
- [x] T063 [Polish] Run full workspace build, linter, and complete test suite across all 5 packages

---

## Dependencies & Execution Order

### Phase Dependencies
- **Setup (Phase 1)**: Can start immediately.
- **Foundational (Phase 2)**: Depends on Setup (Phase 1) — **BLOCKS all user stories**.
- **User Stories (Phase 3+)**:
  - **US1 (P1 - Lifecycle Engine)**: Can start after Foundational.
  - **US2 (P1 - Roles & Permissions)**: Depends on US1 state machine.
  - **US3 (P2 - Element Comments & Blockers)**: Can run in parallel with US4 after US1 & US2.
  - **US4 (P2 - Approval Gates & Generation Interlock)**: Depends on US1 & US2.
  - **US5 (P2 - AI Refinement Integration)**: Depends on US1, US2, and US4.
  - **US6 (P3 - Audit Trail & Timeline)**: Hooks into US1, US3, and US4 actions.
  - **US7 (P3 - Approval Strategies & Notifications)**: Enhances US4 approval engine and US1 lifecycle.
- **Polish (Phase 10)**: Depends on completion of all stories.

---

## Parallel Execution Examples

### Parallel Setup & Foundation:
```bash
# Launch packages setup:
Task: T001 Initialize packages/governance-model
Task: T002 Initialize packages/review-comments
Task: T003 Initialize packages/approval-engine
Task: T004 Initialize packages/audit-trail
Task: T005 Initialize packages/review-workflow
```

### Parallel Development across User Stories 3 & 4 (after Foundation):
```bash
# Stream A (Comments & Element Pointer):
Task: T028 Implement RFC 6901 pointer validator in packages/review-comments
Task: T030 Implement ReviewCommentsService in packages/review-comments

# Stream B (Gate Engine & Sequential Check):
Task: T035 Implement sequential gate definition in packages/approval-engine
Task: T036 Implement gate decision recording in packages/approval-engine
```

---

## Implementation Strategy: Vertical Slice Validation

1. **Slice 1 (The First Milestone)**:
   $$\text{Blueprint} \longrightarrow \text{Request Review} \longrightarrow \text{Assign Reviewer} \longrightarrow \text{Approve}$$
   - Completes Phases 1, 2, 3, and 4.
   - Proves that a blueprint can be submitted, assigned, and approved with permission checks before adding comments or advanced gates.
2. **Slice 2 (Controlled Collaboration & Gates)**:
   - Completes Phase 5 (element comments & change requests) and Phase 6 (staged gates & generation lockout).
   - Proves that generation is locked until all prerequisite gates are approved and change requests are resolved.
3. **Slice 3 (AI Governance & Auditability)**:
   - Completes Phase 7 (AI proposal reviews) and Phase 8 (audit trail & activity timeline).
   - Proves AI proposals cannot bypass review and full historical traceability exists.
4. **Slice 4 (Configurable Rules & Polish)**:
   - Completes Phase 9 (strategies & events) and Phase 10 (CLI polish & docs).
   - Delivers the complete Specification Operating System.
