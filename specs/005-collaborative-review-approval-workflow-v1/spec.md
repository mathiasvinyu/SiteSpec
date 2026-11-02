# Feature Specification: Collaborative Review & Approval Workflow v1

**Feature Branch**: `collaborative-review-approval-workflow-v1`

**Created**: 2026-11-02

**Status**: Draft

**Input**: User description: "Collaborative Review & Approval Workflow v1: Create a governance layer that allows multiple stakeholders to participate in blueprint, proposal and SiteSpec reviews while preserving 'The Specification Is The Product'."

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Review Workflow & Decision Transitions (Priority: P1)

As a project stakeholder (Author, Reviewer, Approver, or Administrator), I need a formal state machine for specification artefacts (Blueprints, SiteSpecs, and Change Proposals) that transitions cleanly across draft, in-review, change-requested, approved, rejected, and archived states, so that no artefact is treated as finalized without deliberate, verified sign-off.

**Why this priority**: Core workflow state management is the foundational prerequisite for any structured governance. Without reliable states and transition guards, approval gates, role validations, and notifications cannot operate.

**Independent Test**: Can be independently tested by initializing an artefact review session in Draft, requesting review, transitioning through In Review, submitting Change Requests, updating, and submitting final Approvals or Rejections, verifying state transition guards enforce valid lifecycles.

**Acceptance Scenarios**:

1. **Given** a Blueprint, SiteSpec, or Change Proposal in `Draft` state, **When** an Author or Administrator submits it for review, **Then** its workflow state transitions to `In Review` and review assignment rules are activated.
2. **Given** an artefact in `In Review` state, **When** an assigned Approver submits an Approval meeting the governance rule, **Then** its workflow state transitions to `Approved`.
3. **Given** an artefact in `In Review` state, **When** an assigned Reviewer or Approver submits a Change Request, **Then** its workflow state transitions to `Changes Requested` and the Author is flagged for revision.
4. **Given** an artefact in `Approved` or `Rejected` state, **When** an Administrator archives the specification cycle, **Then** its workflow state transitions to `Archived` and further comments or approvals are locked.

---

### User Story 2 - Granular Reviewer Roles & Permission Enforcement (Priority: P1)

As a team lead or project administrator, I need role-based governance permissions (Author, Reviewer, Approver, Observer, Administrator) configurable per reviewable target, so that only designated approvers can issue binding gate approvals while reviewers and observers can contribute feedback without bypassing sign-off controls.

**Why this priority**: Organizational trust depends on clear separation of duties and tamper-proof role boundaries; non-approvers must not be able to unblock gates or approve proposals.

**Independent Test**: Can be independently tested by assigning test actors to each of the 5 roles on a target artefact, attempting actions (comment, request change, approve, configure rules), and asserting that unauthorized actions are blocked with clear permission violations.

**Acceptance Scenarios**:

1. **Given** a user with the `Reviewer` or `Observer` role, **When** they attempt to execute an `Approve` or `Reject` decision on an artefact, **Then** the system rejects the operation with an authorization failure.
2. **Given** a user with the `Author` role, **When** their artefact is in `In Review`, **Then** they can respond to comments and submit revisions but cannot approve their own artefact unless explicitly permitted by single-user governance rules.
3. **Given** a user with the `Administrator` role, **When** managing a review cycle, **Then** they can reassign reviewers, configure approval rules, and override deadlocks with an explicit audit justification.

---

### User Story 3 - Targeted Blueprint Element Comments & Feedback (Priority: P2)

As a reviewer or approver inspecting a Blueprint or SiteSpec, I need to attach contextual feedback (general comments, questions, approval notes, or change requests) directly to specific blueprint paths or elements (such as a business entity, component schema, layout block, or content field), so that authors know precisely what needs revision.

**Why this priority**: Feedback detached from specific schema elements creates ambiguity and slows revision cycles. Pinpointed comments linked to blueprint elements enable rapid, unambiguous resolution.

**Independent Test**: Can be independently tested by attaching comments with types `Comment`, `Question`, `Approval Note`, and `Change Request` to specific JSON pointers / paths within a blueprint, resolving them, and verifying that unresolved change requests prevent approval transitions.

**Acceptance Scenarios**:

1. **Given** an artefact in `In Review`, **When** a Reviewer highlights or references a specific blueprint element path and submits a `Change Request`, **Then** the comment is recorded against that target path and flags the review item as having open blocker items.
2. **Given** open `Change Request` items on an artefact, **When** an Approver attempts to grant approval, **Then** the system warns or blocks approval until all blocking change requests are resolved or marked as addressed by an Author.
3. **Given** a thread of questions and comments on an element, **When** the Author updates the element specification, **Then** the discussion thread maintains its historical reference to the version where the feedback was given.

---

### User Story 4 - Multi-Stage Blueprint Approval Gates (Priority: P2)

As an enterprise delivery lead, I need a staged gate sequence enforcing dependencies across blueprint layers (Architecture Approved → Content Approved → Design Approved → SiteSpec Approved) before website code generation can proceed, ensuring foundational blueprints are locked before dependent downstream layers are finalized.

**Why this priority**: Enforces architectural discipline and prevents churn caused by designing or generating websites against unapproved content models or unstable architecture blueprints.

**Independent Test**: Can be independently tested by attempting to approve a downstream layer (e.g., Content or Design or full SiteSpec) while upstream prerequisites (e.g., Architecture) remain unapproved, verifying that the gate blocks progression until upstream gates pass.

**Acceptance Scenarios**:

1. **Given** an unapproved Architecture Blueprint, **When** an approver attempts to transition the Content Model Blueprint or final SiteSpec to `Approved`, **Then** the system blocks the transition citing missing upstream gate approvals.
2. **Given** Architecture, Content Model, and Design System blueprints are all `Approved`, **When** the composite SiteSpec review is initiated, **Then** the final SiteSpec approval gate unlocks and permits final sign-off.
3. **Given** an approved SiteSpec, **When** any code generation or deployment action is triggered, **Then** the system verifies that all 4 sequential gates are in `Approved` state before allowing generation to begin.

---

### User Story 5 - AI Refinement Change Proposal Review & Merge Flow (Priority: P2)

As a site author collaborating with the AI Refinement Assistant, I need proposed AI modifications packaged as structured Change Proposals with visual diffs that undergo review, comment, approval, and application, so that AI-generated changes are strictly governed before mutating the canonical specification.

**Why this priority**: Aligns directly with constitutional doctrine: AI provides assistive suggestions, but deterministic human approval and diff inspection must precede any specification mutation.

**Independent Test**: Can be independently tested by generating a Change Proposal from a refinement prompt, inspecting the diff, submitting for review, approving, and verifying that the proposal is deterministically applied to the target specification only upon approval.

**Acceptance Scenarios**:

1. **Given** an AI Refinement suggestion producing a specification diff, **When** the user initiates the change, **Then** the system creates a `Change Proposal` in `Draft` or `In Review` state without directly overwriting the canonical specification.
2. **Given** a `Change Proposal` in review, **When** reviewers inspect it, **Then** they can see the exact structured diff and add element-specific comments or change requests.
3. **Given** an approved `Change Proposal`, **When** the authorized user triggers `Apply`, **Then** the diff is applied to the target specification, a new version is created, and the proposal status transitions to `Approved` and merged.

---

### User Story 6 - Immutable Audit Trail & Activity Timeline (Priority: P3)

As a compliance officer or team lead, I need an immutable audit trail recording who proposed, reviewed, approved, or rejected each change, along with timestamps, roles, and rationale notes, presented as an intelligible activity timeline, so that complete historical accountability is maintained.

**Why this priority**: Provides organizational trust and regulatory traceability, turning the specification platform into an auditable enterprise operating system.

**Independent Test**: Can be independently tested by executing a complete review cycle across multiple users, then querying the audit log and activity timeline to verify every event, actor, timestamp, and rationale is accurately recorded and tamper-resistant.

**Acceptance Scenarios**:

1. **Given** any governance event (creation, assignment, comment, state transition, approval, rejection, or merge), **When** the event occurs, **Then** an immutable audit record is appended containing actor ID, role, action, target artefact, timestamp, and reason/note.
2. **Given** an artefact with historical changes, **When** viewing its Activity Timeline, **Then** milestones (Version Created, Version Reviewed, Version Approved, Version Published) are displayed in chronological order with direct links to respective diffs and review summaries.

---

### User Story 7 - Configurable Approval Strategies & Notification Events (Priority: P3)

As a workspace administrator, I need configurable approval strategies (Single Approval, Multi-Approval, Majority Approval, Mandatory Approver) and lifecycle notification events emitted on status changes, so that teams of varying sizes can tailor approval strictness and integrate notifications into team workflows.

**Why this priority**: Different organizations and project tiers require different governance thresholds (e.g. solo projects vs enterprise multi-stakeholder sign-offs).

**Independent Test**: Can be independently tested by configuring each approval strategy on an artefact, simulating votes, and asserting correct transition thresholds, while verifying corresponding notification events are emitted.

**Acceptance Scenarios**:

1. **Given** a `Mandatory Approver` strategy requiring approval from the Lead Architect, **When** multiple other approvers approve but the Lead Architect has not, **Then** the gate remains `In Review` until the Lead Architect approves.
2. **Given** a `Majority Approval` strategy with 5 assigned approvers, **When** 3 approvers approve, **Then** the gate transitions to `Approved`.
3. **Given** state transitions or review requests, **When** the event triggers, **Then** the system emits structured notification events (`Review Requested`, `Approval Required`, `Changes Requested`, `Approval Granted`) with payload metadata for downstream consumers.

---

### Edge Cases

- **Concurrent Conflicting Approvals/Rejections**: What happens when one assigned approver approves while another approver requests changes simultaneously? The workflow must immediately prioritize `Changes Requested` or `Rejected` over approval, preventing premature gate advancement.
- **Specification Invalidation On Mid-Review Edits**: What happens if an author modifies a blueprint while it is currently `In Review` or partially approved? Any modification to the underlying specification schema MUST invalidate prior partial approvals, reset dependent downstream gates to `In Review` or `Draft`, and notify reviewers that the baseline has changed.
- **Approver Removal or Departure**: What happens if an assigned mandatory approver is removed from the project or inactive? An Administrator must have an auditable override procedure to reassign the mandatory approver role without destroying historical audit records.
- **Circular Gate Deadlock**: What happens if an approval strategy cannot be satisfied (e.g., tie in majority approval or all approvers rejected)? The artefact transitions to `Rejected` with a requirement for a new revision or admin mediation.
- **Empty / Unassigned Reviewers**: What happens when an author attempts to submit an artefact for review with no reviewers or approvers assigned? The system must reject the transition with a validation error requiring valid assignment according to the active governance rule.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: System MUST provide a state machine engine supporting the states: `Draft`, `In Review`, `Changes Requested`, `Approved`, `Rejected`, and `Archived`.
- **FR-002**: System MUST enforce valid state transitions and guard conditions such that terminal or unapproved states cannot be bypassed.
- **FR-003**: System MUST support 5 discrete reviewer roles: `Author`, `Reviewer`, `Approver`, `Observer`, and `Administrator`.
- **FR-004**: System MUST enforce configurable role-based permissions governing who can edit drafts, submit for review, submit comments, request changes, grant approvals, reject artefacts, and archive reviews.
- **FR-005**: System MUST allow assignment of reviewers and approvers to any reviewable artefact target: `Business Profile`, `Architecture Blueprint`, `Content Model Blueprint`, `Design System Blueprint`, `SiteSpec`, and `Change Proposal`.
- **FR-006**: System MUST support attaching threaded feedback items categorized as `Comment`, `Question`, `Approval Note`, or `Change Request` to specific schema paths or elements within a blueprint or proposal.
- **FR-007**: System MUST track resolution status (`Open`, `Addressed`, `Resolved`) for each feedback item and prevent `Approved` transitions if unresolved blocking `Change Request` items exist.
- **FR-008**: System MUST support sequential approval gates requiring prerequisite blueprint approvals in strict order: `Architecture Approved` → `Content Approved` → `Design Approved` → `SiteSpec Approved`.
- **FR-009**: System MUST block deterministic code generation or deployment execution unless the targeted SiteSpec has reached full `Approved` status across all prerequisite gates.
- **FR-010**: System MUST support `Change Proposal` review workflows integrated with the AI Refinement Assistant, presenting visual diffs and requiring explicit approval before merging diffs into the canonical specification.
- **FR-011**: System MUST automatically invalidate existing approvals and reset impacted gates if a specification or proposal is edited after approval has been granted.
- **FR-012**: System MUST maintain an append-only, immutable audit log recording every creation, assignment, comment, state change, approval, rejection, and diff merge, including actor ID, role, timestamp, action, and rationale.
- **FR-013**: System MUST provide an Activity Timeline summarizing major lifecycle milestones: `Version Created`, `Version Reviewed`, `Version Approved`, and `Version Published`.
- **FR-014**: System MUST emit standardized notification events: `Review Requested`, `Approval Required`, `Changes Requested`, and `Approval Granted`, containing event metadata for event consumer integration.
- **FR-015**: System MUST support configurable governance approval strategies: `Single Approval` (any 1 approver), `Multi Approval` (all assigned approvers), `Majority Approval` (> 50% of assigned approvers), and `Mandatory Approver` (specific designated role or person must approve).

### Key Entities *(include if feature involves data)*

- **ReviewableTarget**: The entity under governance (`Business Profile`, `Architecture Blueprint`, `Content Model Blueprint`, `Design System Blueprint`, `SiteSpec`, or `Change Proposal`), referencing its canonical URI, specification version, and current state.
- **ReviewCycle**: An active or historical governance workflow cycle on a target, containing status, assigned roles, applied governance rules, active approval gates, and completion timestamps.
- **ReviewAssignment**: The association between an actor (user/group), a role (`Author`, `Reviewer`, `Approver`, `Observer`, `Administrator`), and a specific ReviewCycle or ReviewableTarget.
- **FeedbackItem**: A comment, question, approval note, or change request linked to a ReviewCycle, target version, specific element JSON path, author, status, and reply thread.
- **ApprovalGate**: A defined governance checkpoint (e.g. Architecture, Content, Design, SiteSpec) specifying prerequisite gates, assigned approvers, required approval strategy, and gate status (`Pending`, `Open`, `Approved`, `Blocked`).
- **ApprovalDecision**: A recorded vote or sign-off by an Approver on a gate or proposal, containing decision (`Approve`, `Reject`, `Request Changes`), mandatory rationale note, and timestamp.
- **AuditEvent**: An immutable event record capturing actor, action type, target entity, previous state, new state, timestamp, and metadata payload.
- **NotificationEvent**: A transient or queueable message emitted when governance actions occur, formatted with event type, recipient IDs, target reference, and actionable links.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: 100% of specification artefacts (Blueprints, Diffs, Change Proposals, SiteSpecs) can be placed under formal review cycles with transition rules strictly enforced.
- **SC-002**: Zero unauthorized users can grant binding approvals or bypass configured approval gates in test suites and operational workflows.
- **SC-003**: 100% of blocking `Change Request` items must be explicitly marked resolved before an artefact can transition to `Approved`.
- **SC-004**: Staged approval gates deterministically block downstream SiteSpec approval and code generation until Architecture, Content, and Design gates are all fully satisfied.
- **SC-005**: 100% of AI Refinement suggestions pass through a structured Change Proposal and diff review workflow before canonical specifications are modified.
- **SC-006**: Complete, tamper-evident audit trails are recorded for 100% of state transitions, comments, and approval decisions, queryable via the Activity Timeline.
- **SC-007**: Review state transitions and gate validations execute in under 200 milliseconds, ensuring a responsive workflow experience.

## Assumptions

- **Target Specification Preservation**: In accordance with the SiteSpec Constitution ("The Specification Is The Product"), the governance layer governs the canonical Website Specification and its constituent blueprints, never emitted code.
- **Authentication & User Identity**: User identity, session tokens, and basic organizational memberships are supplied by the host application environment and mapped into the 5 review roles.
- **UI Decoupling**: The governance engine defines core domain models, state machines, validation rules, and event payloads; visual review interfaces (e.g. diff visualizers, timeline components) consume these models via defined contracts.
- **Default Approval Strategy**: When not explicitly customized by an administrator, the default governance strategy is `Single Approval` by an assigned `Approver` for individual blueprints, and sequential staged gates for full SiteSpec generation.
- **Event Dispatch Mechanism**: Notification events are emitted through an in-memory/standard event emitter interface capable of being wired to webhooks, websockets, or message queues without coupling the core governance engine to a specific transport.

