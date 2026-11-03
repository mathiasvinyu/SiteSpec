# Feature Specification: Collaborative Real-Time Reviews v1

**Feature Branch**: `collaborative-real-time-reviews`

**Created**: 2026-11-03

**Status**: Draft

**Input**: User description: "The only thing still largely single-user is the review process. The next evolution is: Multiple Stakeholders -> Shared Understanding -> Collaborative Decisions -> Governed Approvals. Design and implement Collaborative Real-Time Reviews v1."

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Live Presence & Shared Review Session (Priority: P1)

As a review participant (Stakeholder, Architect, Designer, Developer, Approver, or Client), I want to create or join a real-time review session anchored to a specific blueprint, change proposal, or SiteSpec version, so that I can see who is currently viewing, reviewing, or actively participating alongside me in real time.

**Why this priority**: Core foundation of real-time collaboration. Without shared session lifecycle and live presence awareness, participants cannot coordinate simultaneous reviews or know who is actively engaged.

**Independent Test**: Can be independently tested by starting a session on a blueprint/proposal, having two users join with distinct roles, and verifying that both receive immediate presence indicators (viewing, reviewing, active) and clean leave/close lifecycle events.

**Acceptance Scenarios**:

1. **Given** an approved or draft blueprint, proposal, or SiteSpec, **When** a user with Reviewer, Author, or Administrator privileges creates a review session, **Then** a new session is initialized and bound to that specific artifact target.
2. **Given** an active review session, **When** another stakeholder joins or leaves the session, **Then** the presence state is broadcast to all participants showing their role (Viewer, Reviewer, Approver) and status (Currently Viewing, Currently Reviewing, Recently Active).
3. **Given** an active session, **When** the session leader or Administrator closes the session, **Then** the session transitions to Closed, presence is terminated, and the complete session history is finalized into the audit timeline.

---

### User Story 2 - Contextual Annotations & Collaborative Comment Threads (Priority: P1)

As a reviewer or stakeholder, I want to attach comments, questions, review notes, and decision notes directly to specific blueprint entities, pages, relationships, design tokens, user journeys, or SiteSpec sections, and discuss them via live threaded replies, so that feedback remains anchored to the exact artifact and unambiguous to all participants.

**Why this priority**: Essential to moving beyond asynchronous communication. Contextual discussion eliminates ambiguity and ensures discussions are strictly tethered to the specification elements being evaluated.

**Independent Test**: Can be tested by navigating to a specific entity or page in a blueprint, creating an annotation with a question or note, having another participant reply in real time, and verifying the annotation remains tethered to that artifact.

**Acceptance Scenarios**:

1. **Given** an active review session, **When** a participant selects a specific artifact target (e.g., page, entity, relationship, design token, journey, or section) and posts a comment or question, **Then** an annotation is pinned to that target and broadcast instantly in the session.
2. **Given** an existing comment thread, **When** a participant replies or flags it as a Decision Note or Review Note, **Then** the thread updates in real time for all active participants and records the author and timestamp.
3. **Given** an open discussion thread, **When** the thread creator or an Approver marks the thread as Resolved or Closed, **Then** the thread status updates across all connected clients and records the resolution details.

---

### User Story 3 - Governed Approval Visibility & Review Workflow (Priority: P2)

As an approver or author, I want pending approvals, completed approvals, and review rejections to be visibly tracked and updated in real time within the session, without bypassing established governance and role permissions, so that all participants have shared visibility into approval readiness and decision status.

**Why this priority**: Governance and human oversight are core constitutional principles. Reviewers must see approval states in real time, while enforcing that only designated Approvers can grant or reject approvals.

**Independent Test**: Can be tested by initiating an approval request during a session, observing real-time status changes as approvers cast decisions, and verifying that unauthorized roles cannot execute approval state transitions.

**Acceptance Scenarios**:

1. **Given** an active review session linked to a change proposal, **When** an approval is requested, **Then** an approval item is broadcast in the session feed displaying pending approvers.
2. **Given** a pending approval request, **When** an authorized Approver records an approval or rejection with notes, **Then** the approval status updates live for all session members and triggers an audit log event.
3. **Given** a user with Observer or Reviewer role, **When** they attempt to trigger an approval decision, **Then** the system rejects the operation with a role permission error.

---

### User Story 4 - Live Activity Feed & Chronological Session Timeline (Priority: P2)

As a participant or auditor, I want a live activity feed streaming session events (session started, comment added, thread resolved, proposal submitted, approval requested/granted) and an auditable timeline record, so that every action taken during the review is immediately clear and permanently traceable in the project history.

**Why this priority**: Ensures transparency during fast-paced reviews and guarantees compliance with the platform constitution's requirement for auditable changes and complete project traceability.

**Independent Test**: Can be tested by executing a sequence of session actions (join, annotate, comment, resolve, approve) and confirming that the live feed displays each event in chronological order and persists them to the session timeline.

**Acceptance Scenarios**:

1. **Given** a live review session, **When** any participant takes an action (comments, annotates, updates status, requests approval), **Then** an activity card is appended chronologically to the live feed for all connected participants.
2. **Given** a completed or ongoing session, **When** a user views the Session Timeline, **Then** the system presents a full chronological log of who reviewed, commented, approved, and when each event occurred.

---

### User Story 5 - AI Analyst & AI Refinement In-Session Inquiries (Priority: P3)

As a reviewer during a collaborative session, I want to query the AI Project Analyst and review AI Refinement Assistant change proposals within the shared session context, so that stakeholders can quickly understand architectural rationales, recent changes, and proposal impacts together.

**Why this priority**: Allows AI assistance without violating human authority. Reviewers get instantaneous answers to questions like "Why was this structure chosen?" or "What changed recently?" directly inside their joint discussion.

**Independent Test**: Can be tested by invoking an AI Analyst query during a review session on a selected blueprint entity and verifying that the answer and relevant citations are visible to session participants and preserved in the discussion log.

**Acceptance Scenarios**:

1. **Given** an active review session, **When** a reviewer submits an architectural inquiry (e.g., "Why was this entity decoupled?" or "What business objective drove this page?"), **Then** the AI Project Analyst returns a contextual rationale referencing specification decisions and history.
2. **Given** an AI Refinement Assistant proposal under review, **When** reviewers discuss the proposed diff in the session, **Then** all comments and resolution states remain attached to the proposal until an approver makes a decision.

---

### Edge Cases

- **Participant Disconnection & Reconnection**: When a participant experiences intermittent network failure or closes their tab, the presence system transitions their status to "Recently Active" for a defined grace period before marking them offline, and seamlessly resynchronizes their comment feed and state upon reconnection.
- **Concurrent Commenting & Resolution on the Same Target**: When two reviewers comment on or resolve the same annotation target simultaneously, events are ordered via monotonic server sequence timestamps so no comments are overwritten or silently dropped.
- **Session Closure with Open Discussions**: If a session is closed while discussion threads remain open or approvals remain pending, the system prompts the session leader with an unresolved item summary and records the closure state without discarding thread records.
- **Target Deleted or Modified in Specification**: If an underlying entity or section is modified or renamed in a subsequent proposal version, existing annotations retain their historical target anchor and are flagged with a "Target Modified in newer version" indicator.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: System MUST support creating, joining, leaving, and closing review sessions linked to Blueprints, Change Proposals, or SiteSpecs.
- **FR-002**: System MUST maintain and broadcast real-time presence indicators for active participants, distinguishing between Viewer, Reviewer, and Approver roles and displaying states (Currently Viewing, Currently Reviewing, Recently Active).
- **FR-003**: System MUST allow participants to create comments, replies, questions, decision notes, and review notes attached to specific artifact targets (Pages, Entities, Relationships, Design Tokens, User Journeys, SiteSpec Sections).
- **FR-004**: System MUST maintain discussion thread resolution lifecycles with explicit states: `Open`, `Under Discussion`, `Resolved`, and `Closed`.
- **FR-005**: System MUST provide a chronological live activity feed displaying session milestones and events (Review Started, Comment Added, Approval Requested, Change Proposal Submitted, Approval Granted/Rejected).
- **FR-006**: System MUST enforce governance permissions based on defined roles (`Author`, `Reviewer`, `Approver`, `Observer`, `Administrator`), ensuring non-approvers cannot approve proposals and observers cannot mutate review state.
- **FR-007**: System MUST provide real-time approval visibility tracking pending approvals, completed approvals, and rejections alongside approver notes and timestamps.
- **FR-008**: System MUST integrate with the Audit Trail and Timeline Explorer to persist every session event (joins, comments, resolutions, approvals) into permanent project history.
- **FR-009**: System MUST support in-session review and discussion of AI Refinement Assistant change proposals prior to human approval decision.
- **FR-010**: System MUST enable reviewers to query the AI Project Analyst within the session regarding architectural rationale, recent changes, approval blockers, and business objectives.
- **FR-011**: System MUST provide a notification model dispatching events for mentions, review requested, approval requested, comment added, thread resolved, and decision recorded.
- **FR-012**: System MUST strictly isolate collaborative review from content authoring; live specification editing, direct blueprint mutation, and concurrent text authoring MUST NOT be permitted in review sessions.

### Key Entities *(include if feature involves data)*

- **ReviewSession**: Represents an active or closed collaborative review instance. Contains session ID, target artifact reference (blueprint ID, proposal ID, or spec version), host/initiator, session status (`active`, `closed`), creation timestamp, and closed timestamp.
- **SessionParticipant**: Represents a user connected to a review session. Contains user ID, display name, role (`Author`, `Reviewer`, `Approver`, `Observer`, `Administrator`), presence state (`viewing`, `reviewing`, `recently_active`), current focus target, and last heartbeat timestamp.
- **ReviewAnnotation**: Anchors a review conversation to a specific artifact element. Contains annotation ID, session ID, target type (`page`, `entity`, `relationship`, `token`, `journey`, `section`), target identifier/path, creator ID, and status (`open`, `under_discussion`, `resolved`, `closed`).
- **ReviewComment**: An individual entry within an annotation thread. Contains comment ID, annotation ID, author ID, comment type (`comment`, `reply`, `question`, `decision_note`, `review_note`), content, created timestamp, and resolution reference.
- **SessionActivityEvent**: An auditable event record within the session. Contains event ID, session ID, actor ID, event type (`session_started`, `comment_added`, `approval_requested`, `proposal_submitted`, `approval_granted`, `approval_rejected`, `thread_resolved`), payload, and timestamp.
- **ApprovalStatusRecord**: Real-time snapshot of governance approval progress for a proposal within a session. Contains proposal ID, session ID, required approver roles, pending approvers, completed decisions (approver, status, timestamp, rationale), and overall verdict.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: Multiple stakeholders (minimum 5 concurrent participants tested) can join a review session and see presence and focus updates within 500ms of state changes.
- **SC-002**: Real-time comments, replies, and status transitions reflect across all connected clients within 300ms under standard network conditions.
- **SC-003**: 100% of review session actions (session events, comments, resolutions, and approval decisions) are recorded in the audit trail without loss or inconsistency.
- **SC-004**: Zero unauthorized approval transitions: 100% of approval submissions verify role capabilities against governance policies.
- **SC-005**: 100% boundary enforcement: No review session capability allows direct mutation or concurrent editing of the underlying SiteSpec or blueprint content.
- **SC-006**: Reviewers can resolve at least 80% of routine contextual questions during live sessions without requiring out-of-band communication tools.

## Assumptions

- Users possess authenticated identity credentials with pre-assigned workspace or project roles (`Author`, `Reviewer`, `Approver`, `Observer`, `Administrator`).
- Real-time transport (e.g., WebSocket, SSE, or event pub/sub) is available in the deployment environment with graceful fallback to short-interval synchronization if interrupted.
- Core governance models, SiteSpec schemas, and the existing Approval Engine / Timeline Explorer from prior feature versions serve as the underlying foundation for recording approvals and audit logs.
- Document and blueprint authoring remains an explicit asynchronous proposal workflow; real-time concurrent document editing (such as operational transformation or CRDTs for raw markdown text) is strictly out of scope for v1.

