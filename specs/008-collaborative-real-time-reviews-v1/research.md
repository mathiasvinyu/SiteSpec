# Research & Architectural Decisions: Collaborative Real-Time Reviews v1

**Date**: 2026-11-03  
**Status**: Completed  
**Branch**: `collaborative-real-time-reviews`

---

## 1. Domain Object Hierarchy & Primary Abstraction

### Decision: `ReviewSession` as a First-Class Domain Object
Rather than treating collaboration as an ephemeral UI overlay consisting of loose presence indicators and comments, `ReviewSession` is elevated to a first-class domain citizen alongside `SiteSpec` and `ChangeProposal`.

```
                    ┌─────────────────────────┐
                    │  SiteSpec / Proposal    │
                    │   (Canonical Artifact)  │
                    └────────────┬────────────┘
                                 │ anchors
                                 ▼
                    ┌─────────────────────────┐
                    │      ReviewSession      │
                    │  (Session & Governance) │
                    └──────┬────────────┬─────┘
           attaches to     │            │ attaches to
        ┌──────────────────┴──┐      ┌──┴─────────────────┐
        ▼                     ▼      ▼                    ▼
┌───────────────┐     ┌────────────┐ ┌──────────────┐ ┌────────────────┐
│   Presence    │     │Annotation &│ │Approval State│ │  AI Analyst &  │
│  & Heartbeat  │     │ Discussions│ │  Visibility  │ │Refinement Flow │
└───────────────┘     └────────────┘ └──────────────┘ └────────────────┘
```

**Rationale**:
- Elevating `ReviewSession` enables unified future extensions (workshop mode, stakeholder reviews, client sign-off boards, enterprise workspace integrations) without refactoring the foundational domain model.
- Every collaborative event, comment, status change, and approval checkpoint is scoped to a specific `sessionId` and target artifact ID/version.
- Clear lifecycle boundaries: Session creation, active participation, resolution phase, and audited closure.

---

## 2. Real-Time Transport & Event Model

### Decision: Transport-Agnostic Session Event Bus with In-Memory Broker & Realtime Adapters
- Define an event-driven core (`@sitespec/realtime-events`) based on a typed publisher/subscriber bus.
- Provide an in-process / Node EventEmitter transport reference implementation that works deterministically in headless environments, test suites, and CLI workflows.
- Provide WebSocket / SSE / BroadcastChannel compatible interface contracts (`RealtimeTransportAdapter`) so frontends and distributed servers can plug in seamlessly.
- Monotonic sequence numbering (`seq`) per session ensures total ordering of events, preventing race conditions during concurrent comments or state updates.

---

## 3. Presence & Liveness Strategy

### Decision: Explicit Heartbeat Matrix with Graceful Degradation
- **Presence States**:
  - `active` ("Currently Reviewing" / focused on an artifact)
  - `viewing` ("Currently Viewing" session overview)
  - `idle` ("Recently Active" - heartbeat received within grace window, e.g., 30s-60s)
  - `offline` (timed out / left session)
- **Roles in Presence**: Viewer, Reviewer, Approver, Author, Administrator.
- **Session Recovery**: Participants store a session token/ID. If the socket or connection drops, reconnecting broadcasts a `participant_reconnected` event and immediately fetches the current session snapshot (active participants, current annotations, pending approvals).

---

## 4. Discussion & Annotation Strategy

### Decision: Two-Tier Hierarchy (Contextual Annotation -> Discussion Thread)
1. **`ReviewAnnotation`**: Anchors directly to a target artifact:
   - Target types: `page`, `entity`, `relationship`, `token`, `journey`, `section`, `proposal_diff`.
   - Selector: Specific key or JSON-pointer / path (e.g. `pages/checkout`, `entities/Order/fields/total`).
   - Thread Status: `open` -> `under_discussion` -> `resolved` -> `closed`.
2. **`ReviewComment`**: Contained within an annotation thread:
   - Types: `comment`, `reply`, `question`, `decision_note`, `review_note`.
   - Markdown content, author, created timestamp.
   - Preserves constitutional requirement: "Decisions must be attributable and auditable."

---

## 5. Governance Integration & Non-Goals

### Decision: Read-Only Collaborative Layer & Strict Governance Gateway
- **Strict Boundary**: Review sessions DO NOT allow direct editing of SiteSpec YAML/JSON or live blueprint document authoring.
- **Approval Actions**: Any approval or rejection action initiated within a session delegates directly to `@sitespec/approval-engine` and verifies role capabilities (`canApprove`, `canReject`).
- **Audit Integration**: Any session lifecycle transition (created, joined, commented, resolved, approved, closed) automatically produces a standardized `AuditEvent` dispatched to `@sitespec/audit-trail` and indexed by `@sitespec/timeline-engine`.
- **AI Integration**: AI Project Analyst answers and AI Refinement Assistant proposal evaluations operate in-session via prompt services, outputting contextual citations without granting AI approval authority.

