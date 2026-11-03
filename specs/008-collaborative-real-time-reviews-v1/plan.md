# Implementation Plan: Collaborative Real-Time Reviews v1

**Branch**: `collaborative-real-time-reviews` | **Date**: 2026-11-03 | **Spec**: [spec.md](./spec.md)

**Input**: Feature specification from `specs/008-collaborative-real-time-reviews-v1/spec.md`

## Summary

Design and implement **Collaborative Real-Time Reviews v1**, transforming the review experience from asynchronous and siloed interactions into **Governed Collaborative Decision-Making** around canonical specifications.

The core architectural paradigm establishes `ReviewSession` as a primary domain object (equivalent in stature to `SiteSpec` and `ChangeProposal`). All collaborative interactions—presence awareness, contextual discussion threads, decision notes, live activity streaming, AI analyst inquiries, and approval visibility—hang directly off the active `ReviewSession`.

Strict architectural boundaries are maintained:
1. **Review, Not Editing**: Live specification editing, direct blueprint mutation, and concurrent authoring are strictly excluded.
2. **Authoritative Governance**: Real-time tools enhance visibility and coordination, while all approval transitions and permission enforcement strictly execute through existing governance policies and engines.
3. **Traceability**: All session milestones, participant events, comment resolutions, and approval votes automatically feed the immutable audit ledger and timeline history.

---

## Technical Context

**Language/Version**: TypeScript 5.5.4, Node.js >= 20.0.0 (ES Modules)  
**Primary Dependencies**: Vitest 2.1.0, Zod (schema validation), `@sitespec/governance-model`, `@sitespec/review-workflow`, `@sitespec/review-comments`, `@sitespec/approval-engine`, `@sitespec/audit-trail`, `@sitespec/timeline-engine`, `@sitespec/refinement-assistant`, `@sitespec/project-analyst-core`  
**Storage**: File-backed JSON session persistence in `.sitespec/sessions/` and `.sitespec/governance/` with zero dependency on external database servers.  
**Testing**: Comprehensive Vitest unit and integration suites covering session lifecycles, presence tracking/heartbeats, threaded comments, role-based approval controls, AI queries, and timeline/audit ledger synchronization.  
**Target Platform**: Node.js core services & headless runtime with contract-ready interfaces for WebSockets, SSE, and UI visualizers.  
**Performance Goals**: Event dispatch latency < 100ms in-process; presence heartbeat sweep in < 50ms; instant session snapshot recovery.  
**Constraints**: Zero direct specification mutation during review sessions; 100% adherence to SiteSpec Constitution principles (Human review mandatory, auditable changes, specification as product).

---

## Constitution Check

*GATE: Verified against SiteSpec Constitution.*

- **Principle I (The Specification Is The Product)**: PASSED. Collaborative reviews center exclusively on evaluating, refining, and approving canonical specifications and change proposals.
- **Principle VI (Deterministic Generation Over AI Code Generation)**: PASSED. Review sessions govern specification readiness before any generation occurs. No AI code generation is permitted.
- **Principle VII (Human Review Before Generation)**: PASSED. The entire purpose of this feature is to empower human stakeholders (Architects, Reviewers, Approvers, Clients) with shared understanding and collaborative governance prior to generation.
- **Principle XIV (Automation With Human Oversight)**: PASSED. AI Refinement Assistant proposals and AI Analyst inquiries are subject to collaborative human scrutiny and final human approval.
- **Principle XI (Separation Of Concerns)**: PASSED. Clear modular separation across `review-sessions`, `collaboration`, `realtime-events`, `presence`, `review-annotations`, and `activity-feed`.

---

## Project Structure

### Documentation (this feature)

```text
specs/008-collaborative-real-time-reviews-v1/
├── spec.md              # Feature specification
├── plan.md              # Implementation plan (this file)
├── research.md          # Architectural decisions & domain object hierarchy
├── data-model.md        # Domain entities, schemas, and event models
├── quickstart.md        # Walkthrough & validation scenarios
├── contracts/           # Service interfaces and bus contracts
│   └── review-session-contracts.ts
├── checklists/
│   └── requirements.md  # Spec quality checklist
└── tasks.md             # Implementation tasks (generated via /speckit-tasks)
```

### Source Code Architecture & Packages

```text
packages/
├── review-sessions/         # ReviewSession domain object, repository & lifecycle service
│   ├── src/
│   │   ├── models/          # Session entity schemas (Zod)
│   │   ├── services/        # ReviewSessionService, SessionStore
│   │   └── index.ts
│   └── tests/
├── realtime-events/         # Event bus, monotonic sequencing & transport adapters
│   ├── src/
│   │   ├── bus/             # RealtimeEventBus, InProcessEventBus
│   │   ├── types/           # SessionActivityEvent definitions
│   │   └── index.ts
│   └── tests/
├── presence/                # Presence tracking, heartbeat matrix, focus & role awareness
│   ├── src/
│   │   ├── services/        # PresenceService, HeartbeatTracker
│   │   └── index.ts
│   └── tests/
├── review-annotations/      # Contextual artifact anchors, threaded discussions & decision notes
│   ├── src/
│   │   ├── models/          # Annotation, Comment, TargetType schemas
│   │   ├── services/        # AnnotationService, ThreadManager
│   │   └── index.ts
│   └── tests/
├── activity-feed/           # Live feed aggregation, chronological stream & timeline exporter
│   ├── src/
│   │   ├── services/        # ActivityFeedService, FeedAggregator
│   │   └── index.ts
│   └── tests/
└── collaboration/           # Unified facade orchestrating sessions, governance, AI & audit
    ├── src/
    │   ├── facade/          # CollaborativeReviewFacade
    │   ├── integrations/    # ApprovalEngine, AIAnalyst, RefinementAssistant, AuditTrail bridges
    │   └── index.ts
    └── tests/
```

---

## Milestones & Implementation Progression

### M1: Review Session Foundation (`@sitespec/review-sessions`, `@sitespec/realtime-events`)
- Create `ReviewSession` domain model, states (`created`, `active`, `in_review`, `concluded`, `closed`), and repository storage in `.sitespec/sessions/`.
- Implement `ReviewSessionService` supporting create, join, leave, list, and close operations.
- Implement `RealtimeEventBus` with session scoping, monotonic sequence numbers, and typed event dispatching.
- **Outcome**: A fully functional, persistent review session lifecycle testable independently.

### M2: Discussion & Comments (`@sitespec/review-annotations`)
- Implement comment models (`comment`, `reply`, `question`, `decision_note`, `review_note`).
- Support thread lifecycle transitions: `open` -> `under_discussion` -> `resolved` -> `closed`.
- Unit tests validating thread creation, replies, role tagging, and resolution with notes.
- **Outcome**: Threaded discussions with clear decision note semantics.

### M3: Contextual Annotations (`@sitespec/review-annotations`)
- Support artifact-anchored annotations targeting Pages, Entities, Relationships, Design Tokens, User Journeys, and SiteSpec Sections.
- Multi-target selector queries allowing retrieval of all open discussions for a specific entity or page.
- **Outcome**: Discussion is strictly contextualized to specification elements.

### M4: Presence Awareness (`@sitespec/presence`)
- Implement heartbeat tracking, focus reporting (what entity/page the participant is currently viewing), and role labeling (Viewer, Reviewer, Approver).
- Implement liveness state matrix: `viewing`, `reviewing`, `recently_active`, `offline`.
- Automated stale participant sweep and reconnection snapshot recovery.
- **Outcome**: Full presence visibility showing who is reviewing what in real time.

### M5: Live Activity Feed (`@sitespec/activity-feed`)
- Aggregate all session events chronologically with monotonic ordering.
- Provide filtered views: comments only, approvals only, participant activity.
- Integration tests ensuring event feeds stream accurately to connected subscribers.
- **Outcome**: Real-time transparency of review progress.

### M6: Approval Visibility & Governance Integration (`@sitespec/collaboration`)
- Connect review sessions directly to `@sitespec/approval-engine` and `@sitespec/governance-model`.
- Real-time approval dashboard snapshot: required approvers, pending decisions, approved/rejected states with rationale.
- Strict role enforcement: verify non-approvers cannot submit approvals or bypass policies.
- **Outcome**: Live approval decisions without bypassing existing governance.

### M7: AI Refinement Integration (`@sitespec/collaboration`)
- Anchor change proposals from `@sitespec/refinement-assistant` into review sessions.
- Allow participants to discuss proposed diffs collaboratively before casting approval votes.
- **Outcome**: AI proposals evaluated in shared review sessions before adoption.

### M8: AI Project Analyst Integration (`@sitespec/collaboration`)
- Enable participants to invoke `@sitespec/project-analyst-core` inside an active review session.
- Support strategic and architectural questions (e.g., "Why was this structure chosen?", "What changed recently?", "What is blocking approval?") and broadcast answers with citations into session notes.
- **Outcome**: In-session AI assistance grounded in deterministic project data.

### M9: Audit Trail, Timeline Explorer & Notifications (`@sitespec/collaboration`)
- Automatically emit audit events to `@sitespec/audit-trail` for every session lifecycle transition, comment resolution, and approval decision.
- Integrate session history into `@sitespec/timeline-engine` so reviews appear seamlessly in the project timeline.
- Notification dispatching for mentions, review invites, approval requests, and thread resolutions.
- **Outcome**: 100% auditable history and stakeholder notification dispatch.

---

## Testing Strategy

1. **Session Lifecycle Tests**: Create, join multiple users, list active sessions, conclude, close, verify persistence.
2. **Real-time Event Sequencing Tests**: Verify monotonic ordering under concurrent events; test subscription and broadcast isolation between different sessions.
3. **Presence & Heartbeat Tests**: Join, record heartbeats, update focus targets, test timeout degradation to `recently_active` and `offline`, test reconnection snapshot.
4. **Contextual Annotation Tests**: Anchor comments to pages/entities, reply, flag decision notes, resolve threads, query by target artifact.
5. **Governance & Approval Tests**: Attempt unauthorized approvals with Observer/Reviewer roles (must fail); execute legitimate approvals with Approver role and verify state updates.
6. **AI Integration Tests**: Execute in-session AI Project Analyst questions; review AI refinement diffs within session threads.
7. **Audit & Timeline Integration Tests**: Assert that every session action creates an immutable `AuditEvent` queryable via `TimelineEngine`.
