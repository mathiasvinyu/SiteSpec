# Tasks: Collaborative Real-Time Reviews v1

**Input**: Design documents from `/specs/008-collaborative-real-time-reviews-v1/`  
**Prerequisites**: [plan.md](./plan.md) (required), [spec.md](./spec.md) (required for user stories), [research.md](./research.md), [data-model.md](./data-model.md), [contracts/review-session-contracts.ts](./contracts/review-session-contracts.ts), [quickstart.md](./quickstart.md)

**Tests**: Includes targeted Vitest suites for each milestone package (`review-sessions`, `realtime-events`, `presence`, `review-annotations`, `activity-feed`, and `collaboration`) to verify governance, session lifecycle, deterministic ordering, and audit trail integrity.

**Organization**: Tasks are structured strictly around the **milestone progression (M1 through M11)**, establishing `ReviewSession` as the primary domain object upon which all subsequent collaboration capabilities attach.

## Format: `[ID] [P?] [Milestone] Description`

- **[P]**: Can run in parallel (different files, no dependencies)
- **[Milestone]**: Which milestone this task belongs to (e.g., M1, M2, M3...)
- Includes exact file paths in descriptions

---

## Phase 1: Setup (Shared Package Infrastructure)

**Purpose**: Initialize packages and monorepo configurations for the collaboration architecture

- [x] T001 Initialize `packages/review-sessions` with `package.json` and `tsconfig.json`
- [x] T002 [P] Initialize `packages/realtime-events` with `package.json` and `tsconfig.json`
- [x] T003 [P] Initialize `packages/presence` with `package.json` and `tsconfig.json`
- [x] T004 [P] Initialize `packages/review-annotations` with `package.json` and `tsconfig.json`
- [x] T005 [P] Initialize `packages/activity-feed` with `package.json` and `tsconfig.json`
- [x] T006 [P] Initialize `packages/collaboration` with `package.json` and `tsconfig.json`
- [x] T007 Configure package dependencies and build scripts in root `package.json`

---

## Phase 2: M1 — Review Session Foundation (Core Domain Object) 🎯 Foundation MVP

**Goal**: Establish `ReviewSession` as a first-class domain object (alongside `SiteSpec` and `ChangeProposal`) and link sessions to all governed artifacts with event bus plumbing.

### Tests for M1
- [x] T008 [P] [M1] Unit tests for ReviewSession entity validation and state transitions in `packages/review-sessions/tests/session-model.test.ts`
- [x] T009 [P] [M1] Integration test for session repository and file-backed persistence in `packages/review-sessions/tests/session-repository.test.ts`
- [x] T010 [P] [M1] Event bus ordering and sequence test in `packages/realtime-events/tests/event-bus.test.ts`

### Implementation for M1
- [x] T011 [P] [M1] Implement ReviewSession domain model, Zod schemas, and session status enum (`created`, `active`, `paused`, `completed`, `archived`) in `packages/review-sessions/src/models/session.ts`
- [x] T012 [P] [M1] Implement RealtimeEventBus with session channel isolation and monotonic sequence generation in `packages/realtime-events/src/bus/event-bus.ts`
- [x] T013 [M1] Implement file-backed SessionStore repository persisting to `.sitespec/sessions/` in `packages/review-sessions/src/repository/session-store.ts`
- [x] T014 [M1] Implement ReviewSessionService supporting create, join, leave, pause, resume, and close lifecycle transitions in `packages/review-sessions/src/services/review-session-service.ts`
- [x] T015 [M1] Implement session target linking to Business Profiles, Architecture Blueprints, Content Models, Design Blueprints, SiteSpecs, and Change Proposals in `packages/review-sessions/src/services/session-target-linker.ts`
- [x] T016 [M1] Export public API for `@sitespec/review-sessions` and `@sitespec/realtime-events` in their respective `src/index.ts` files

**Checkpoint**: Core ReviewSession domain object created, linked to artifacts, and persisted.

---

## Phase 3: M2 — Comments & Discussion

**Goal**: Enable structured, threaded review discussions anchored inside a review session.

### Tests for M2
- [x] T017 [P] [M2] Unit test for comment hierarchy and thread resolution state machine in `packages/review-annotations/tests/thread-service.test.ts`

### Implementation for M2
- [x] T018 [P] [M2] Implement comment, reply, question, decision note, and review note models with Zod schemas in `packages/review-annotations/src/models/comment.ts`
- [x] T019 [M2] Implement ThreadService managing comment hierarchy, thread creation, replies, and status transitions (`open`, `in_discussion`, `resolved`, `closed`) in `packages/review-annotations/src/services/thread-service.ts`
- [x] T020 [M2] Implement thread summary generator compiling discussion summaries and decision notes in `packages/review-annotations/src/services/thread-summary-service.ts`

**Checkpoint**: Discussion threads, notes, and resolution lifecycles fully operational.

---

## Phase 4: M3 — Contextual Annotations

**Goal**: Anchor discussions directly to specific specification elements (Pages, Entities, Relationships, Taxonomies, Journeys, Design Tokens, SiteSpec Sections, Change Proposals).

### Tests for M3
- [x] T021 [P] [M3] Unit tests for annotation anchor resolution and multi-target lookup in `packages/review-annotations/tests/annotation-service.test.ts`
- [x] T022 [P] [M3] Integration tests for annotation persistence across version changes in `packages/review-annotations/tests/annotation-persistence.test.ts`

### Implementation for M3
- [x] T023 [P] [M3] Implement ReviewAnnotation model and target anchor schemas in `packages/review-annotations/src/models/annotation.ts`
- [x] T024 [M3] Implement AnnotationService and AnnotationRegistry for attaching threads to target keys and querying annotations by target in `packages/review-annotations/src/services/annotation-service.ts`
- [x] T025 [M3] Implement annotation version tracking and historical anchor preservation in `packages/review-annotations/src/services/annotation-version-tracker.ts`
- [x] T026 [M3] Export public API for `@sitespec/review-annotations` in `packages/review-annotations/src/index.ts`

**Checkpoint**: Contextual annotations anchor discussions to specification elements.

---

## Phase 5: M4 — Presence Awareness

**Goal**: Provide live participant visibility, heartbeat matrix, focus tracking, and reconnection support.

### Tests for M4
- [x] T027 [P] [M4] Unit tests for presence state transitions (`active`, `idle`, `recently_active`, `disconnected`) and heartbeat timeouts in `packages/presence/tests/presence-service.test.ts`
- [x] T028 [P] [M4] Integration test for session reconnection and active user recovery in `packages/presence/tests/session-recovery.test.ts`

### Implementation for M4
- [x] T029 [P] [M4] Implement SessionParticipant model and presence state schemas in `packages/presence/src/models/participant.ts`
- [x] T030 [M4] Implement PresenceService tracking heartbeats, inactivity detection, and role-based groupings (current viewers, reviewers, approvers) in `packages/presence/src/services/presence-service.ts`
- [x] T031 [M4] Implement ParticipantFocusTracker updating and broadcasting active element focus in `packages/presence/src/services/focus-tracker.ts`
- [x] T032 [M4] Implement reconnect recovery and state resynchronization in `packages/presence/src/services/recovery-service.ts`
- [x] T033 [M4] Export public API for `@sitespec/presence` in `packages/presence/src/index.ts`

**Checkpoint**: Real-time presence and participant awareness operational with fault tolerance.

---

## Phase 6: M5 — Activity Feed

**Goal**: Build a live, chronological review activity stream and session history projection.

### Tests for M5
- [x] T034 [P] [M5] Unit test for event aggregation, chronological ordering, and type filtering in `packages/activity-feed/tests/activity-feed-service.test.ts`

### Implementation for M5
- [x] T035 [P] [M5] Implement ActivityEvent schemas for all session events (`review_started`, `comment_added`, `reply_added`, `annotation_added`, `approval_requested`, `approval_granted`, `session_closed`) in `packages/activity-feed/src/models/activity-event.ts`
- [x] T036 [M5] Implement ActivityFeedService with event filtering and chronological projection in `packages/activity-feed/src/services/activity-feed-service.ts`
- [x] T037 [M5] Implement session history exporter producing formatted timeline summaries in `packages/activity-feed/src/services/session-timeline-exporter.ts`
- [x] T038 [M5] Export public API for `@sitespec/activity-feed` in `packages/activity-feed/src/index.ts`

**Checkpoint**: Live activity feed streaming chronological review events.

---

## Phase 7: M6 — Approval Visibility & Governance Integration

**Goal**: Expose real-time governance and approval statuses without altering established approval policies.

### Tests for M6
- [x] T039 [P] [M6] Unit tests for approval projection and unauthorized role rejection in `packages/collaboration/tests/approval-visibility.test.ts`

### Implementation for M6
- [x] T040 [P] [M6] Implement SessionApprovalSummary projection model in `packages/collaboration/src/models/approval-summary.ts`
- [x] T041 [M6] Implement ApprovalVisibilityService bridging `@sitespec/approval-engine` to project pending, approved, rejected, and blocked states in `packages/collaboration/src/services/approval-visibility-service.ts`
- [x] T042 [M6] Enforce strict governance role guards verifying that only authorized `Approver` roles can cast approval votes in `packages/collaboration/src/services/governance-guard.ts`

**Checkpoint**: Governed approvals visible in real time while enforcing policy integrity.

---

## Phase 8: M7 — AI Refinement Integration

**Goal**: Support collaborative review of AI Refinement Assistant change proposals within review sessions.

### Tests for M7
- [x] T043 [P] [M7] Integration test for linking ChangeProposal to ReviewSession and diff commenting in `packages/collaboration/tests/proposal-review.test.ts`

### Implementation for M7
- [x] T044 [P] [M7] Implement proposal review session binder linking `@sitespec/refinement-assistant` proposals to ReviewSession in `packages/collaboration/src/integrations/proposal-session-binder.ts`
- [x] T045 [M7] Implement diff element annotation adapter attaching review comments directly to diff entries in `packages/collaboration/src/integrations/diff-comment-adapter.ts`
- [x] T046 [M7] Implement proposal resolution workflow (`Proposal` -> `Discussion` -> `Approval` -> `Apply`) in `packages/collaboration/src/services/proposal-review-workflow.ts`

**Checkpoint**: AI-generated change proposals can be reviewed and discussed collaboratively.

---

## Phase 9: M8 — AI Project Analyst Integration

**Goal**: Support contextual project intelligence inquiries directly within review sessions.

### Tests for M8
- [x] T047 [P] [M8] Integration test for session-grounded AI Analyst inquiries in `packages/collaboration/tests/analyst-session.test.ts`

### Implementation for M8
- [x] T048 [P] [M8] Implement AnalystSessionBridge connecting `@sitespec/project-analyst-core` to active session context in `packages/collaboration/src/integrations/analyst-session-bridge.ts`
- [x] T049 [M8] Implement context-aware query prompts for review sessions (e.g. "Why was this page added?", "What changed recently?", "What blocks approval?") in `packages/collaboration/src/integrations/analyst-session-prompts.ts`
- [x] T050 [M8] Implement session insight broadcaster publishing analyst responses and citations into session activity notes in `packages/collaboration/src/services/session-analyst-service.ts`

**Checkpoint**: AI Project Analyst answers contextual questions inside review sessions.

---

## Phase 10: M9 — Notifications Engine

**Goal**: Ensure participants are alerted to mentions, review requests, and pending approvals with reminder logic.

### Tests for M9
- [x] T051 [P] [M9] Unit test for notification dispatching, mention parsing, and reminder triggers in `packages/collaboration/tests/notification-service.test.ts`

### Implementation for M9
- [x] T052 [P] [M9] Implement Notification model and delivery preference schemas in `packages/collaboration/src/models/notification.ts`
- [x] T053 [M9] Implement NotificationService dispatching events for mentions, review invites, approval requirements, and thread resolutions in `packages/collaboration/src/services/notification-service.ts`
- [x] T054 [M9] Implement ReminderService detecting overdue reviews, stalled discussions, and pending approvals in `packages/collaboration/src/services/reminder-service.ts`

**Checkpoint**: Review notification and reminder subsystem complete.

---

## Phase 11: M10 — Audit & Timeline Integration

**Goal**: Ensure all collaborative activity becomes part of the permanent, immutable project history.

### Tests for M10
- [x] T055 [P] [M10] Integration test verifying collaboration events emit to `@sitespec/audit-trail` and appear in `@sitespec/timeline-engine` in `packages/collaboration/tests/audit-timeline-integration.test.ts`

### Implementation for M10
- [x] T056 [P] [M10] Implement AuditTrailCollaborationAdapter forwarding session lifecycle, comment, resolution, and approval events to `@sitespec/audit-trail` in `packages/collaboration/src/integrations/audit-collaboration-adapter.ts`
- [x] T057 [M10] Implement TimelineCollaborationBridge registering review sessions as first-class milestones in `@sitespec/timeline-engine` in `packages/collaboration/src/integrations/timeline-collaboration-bridge.ts`

**Checkpoint**: 100% of collaborative review actions permanently recorded in audit and timeline history.

---

## Phase 12: M11 — Unified Facade, Testing & Hardening

**Goal**: Assemble `CollaborativeReviewFacade`, run comprehensive end-to-end integration tests, and validate quickstart scenarios.

### Tests for M11
- [x] T058 [P] [M11] End-to-end lifecycle integration test (`SiteSpec` -> `ReviewSession` -> `Annotations` -> `Proposal Review` -> `Analyst Inquiries` -> `Approval Granted` -> `Audit Recorded`) in `packages/collaboration/tests/e2e-review-lifecycle.test.ts`
- [x] T059 [P] [M11] Execute quickstart verification script against all scenarios in `specs/008-collaborative-real-time-reviews-v1/quickstart.md`

### Implementation for M11
- [x] T060 [M11] Implement unified `CollaborativeReviewFacade` orchestrating sessions, annotations, presence, feed, approvals, AI, and audit in `packages/collaboration/src/facade/collaborative-review-facade.ts`
- [x] T061 [M11] Export public API for `@sitespec/collaboration` in `packages/collaboration/src/index.ts`
- [x] T062 [M11] Build all packages (`pnpm run build` or `npm run build`) and verify zero TypeScript or linting errors
- [x] T063 [M11] Run complete test suite across all 6 new packages and verify 100% pass rate

---

## Dependencies & Execution Order

### Milestone Progression
```
M1: ReviewSession Foundation & Event Bus (T001-T016)
   ↓
M2: Comments & Discussion Threads (T017-T020)
   ↓
M3: Contextual Annotations & Artifact Anchors (T021-T026)
   ↓
M4: Presence Awareness & Heartbeat Matrix (T027-T033)
   ↓
M5: Live Activity Feed & Projections (T034-T038)
   ↓
M6: Approval Visibility & Governance Integration (T039-T042)
   ↓
M7: AI Refinement Integration (T043-T046)
   ↓
M8: AI Project Analyst Integration (T047-T050)
   ↓
M9: Notifications Engine (T051-T054)
   ↓
M10: Audit & Timeline Integration (T055-T057)
   ↓
M11: Unified Facade, End-to-End Validation & Quickstart (T058-T063)
```
