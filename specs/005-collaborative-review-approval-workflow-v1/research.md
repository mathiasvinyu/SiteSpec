# Research & Design Decisions: Collaborative Review & Approval Workflow v1

**Feature**: Collaborative Review & Approval Workflow v1  
**Status**: Completed  
**Date**: 2026-11-02  

## 1. Governance Architecture & Package Partitioning

### Context & Challenge
The platform needs a governance layer that allows multiple stakeholders to participate in blueprint, proposal, and SiteSpec reviews while preserving the core constitutional doctrine: **The Specification Is The Product**. The governance system must not mutate or generate code directly; it coordinates decisions, enforces role boundaries, validates approval gates, records immutable audit trails, and emits notification events.

### Decision
We partition the governance architecture into 5 focused, decoupled packages under `packages/*`:
1. `packages/governance-model`: Core TypeScript domain models, enums (`WorkflowState`, `ReviewerRole`, `FeedbackType`, `GateStatus`, `ApprovalStrategy`), Zod schemas, validation guards, and state transition matrices.
2. `packages/review-comments`: In-memory and file-backed threaded feedback system linking comments, questions, approval notes, and change requests directly to specific blueprint JSON paths/elements with resolution status tracking.
3. `packages/approval-engine`: Policy evaluation engine executing approval strategies (`SingleApproval`, `MultiApproval`, `MajorityApproval`, `MandatoryApprover`), staged sequential gates (`Architecture` → `Content` → `Design` → `SiteSpec`), and generation-blocker enforcement.
4. `packages/audit-trail`: Append-only, tamper-evident audit ledger recording every review action, actor identity, timestamp, before/after states, and rationale note, powering the Activity Timeline.
5. `packages/review-workflow`: Orchestration engine integrating state transitions, assignment management, notification event emission, AI Refinement proposal review lifecycle, and CLI integration (`sitespec review`, `sitespec approvals`).

### Rationale
- High cohesion and single responsibility per package.
- `governance-model` is pure schema/types, usable by both backend services and frontend visualizers without circular dependencies.
- `approval-engine` remains isolated from persistence details, allowing arbitrary gate policies to be tested deterministically.
- `audit-trail` operates as an append-only store with cryptographically verifiable event hashes if needed in future iterations.

---

## 2. State Machine Lifecycle & Transition Guards

### Context & Challenge
Reviews require clear states that prevent illegal or out-of-order transitions, race conditions (e.g. concurrent approval vs change request), and accidental gate advancement.

### Decision
Define explicit state machine semantics:
- States: `Draft`, `In Review`, `Changes Requested`, `Approved`, `Rejected`, `Archived`.
- Transition Matrix:
  - `Draft` $\rightarrow$ `In Review` (Action: `SubmitForReview` by Author or Administrator; requires valid assignments).
  - `In Review` $\rightarrow$ `Changes Requested` (Action: `RequestChanges` by Reviewer or Approver; creates blocking feedback).
  - `In Review` $\rightarrow$ `Approved` (Action: `Approve` by Approver meeting the configured strategy; blocked if open Change Requests exist).
  - `In Review` $\rightarrow$ `Rejected` (Action: `Reject` by Approver or Administrator; requires mandatory justification).
  - `Changes Requested` $\rightarrow$ `In Review` (Action: `SubmitRevision` by Author after addressing change requests).
  - `Changes Requested` $\rightarrow$ `Draft` (Action: `RecallToDraft` by Author or Administrator).
  - `Approved` / `Rejected` $\rightarrow$ `Archived` (Action: `Archive` by Administrator).
  - Any Active State $\rightarrow$ `Changes Requested` or `Draft` on underlying spec mutation (Automatic Invalidation Guard).

### Invalidation Rule
If the underlying specification content hash changes while a review cycle is `In Review` or `Approved`, the engine automatically:
1. Records an audit event `SpecModifiedMidReview`.
2. Resets the review state to `Draft` or `Changes Requested`.
3. Marks existing partial approvals as `Invalidated`.
4. Emits `ApprovalInvalidated` notification event to assigned reviewers.

---

## 3. Reviewer Roles & Permission Matrix

### Decision
Define 5 canonical roles:
- `Author`: Can create drafts, submit for review, respond to comments, submit revisions, recall reviews. Cannot approve own work unless single-user governance mode is explicitly configured.
- `Reviewer`: Can inspect artefacts, add comments, ask questions, submit approval notes, and submit `Change Request` blockers. Cannot cast binding approval/rejection votes.
- `Approver`: Holds all Reviewer capabilities PLUS binding decision authority (`Approve`, `Reject`, `Request Changes`) against designated approval gates.
- `Observer`: Read-only access to artefacts, discussions, and timelines. Cannot comment, request changes, or approve.
- `Administrator`: Full governance authority. Can configure approval strategies, assign/reassign reviewers, override deadlocks with mandatory audit justification, and archive cycles.

---

## 4. Staged Approval Gates & Generation Interlocking

### Context & Challenge
The constitution mandates: **Human Review Before Generation** and **Explicit Specifications Over Implicit Behaviour**. Code generation or deployment pipelines must never run against an unapproved or partially approved specification.

### Decision
Define a 4-tier sequential approval gate pipeline:
1. `Architecture Gate`: Evaluates `Architecture Blueprint` (routes, components, system boundaries).
2. `Content Gate`: Evaluates `Content Model Blueprint` (taxonomies, schemas, collections). Prerequisite: Architecture Gate must be `Approved`.
3. `Design Gate`: Evaluates `Design System Blueprint` (tokens, themes, component typography). Prerequisite: Content Gate must be `Approved`.
4. `SiteSpec Gate`: Evaluates composite `SiteSpec`. Prerequisite: Architecture, Content, and Design gates must be `Approved`.

### Integration with Generator
The generation pipeline (`packages/build-pipeline` and `@sitespec/cli`) checks the `ApprovalEngine` gate evaluation service before running Astro or WordPress generators:
```typescript
const gateCheck = await approvalEngine.verifyGenerationEligibility(sitespecId);
if (!gateCheck.eligible) {
  throw new GovernanceGateError(`Generation blocked: Missing approvals for [${gateCheck.missingGates.join(', ')}]`);
}
```

---

## 5. Commenting & Targeted Element Anchoring

### Context & Challenge
Stakeholders must be able to leave feedback at both high-level artefact scope and granular schema levels (e.g., a specific route in the architecture blueprint or a specific field in a content model).

### Decision
Comments use standard RFC 6901 JSON Pointers (e.g. `/routes/2/meta/title` or `/components/Header/props/navItems`) or symbolic element keys (e.g. `blueprint:architecture#page:home`).
- `FeedbackType`: `Comment` (informational), `Question` (requires response), `ApprovalNote` (context for sign-off), `ChangeRequest` (blocking defect/revision request).
- Resolution Workflow: `Open` $\rightarrow$ `Addressed` (author provides fix reference) $\rightarrow$ `Resolved` (reviewer closes).
- Gate Guard: A gate cannot transition to `Approved` while any `ChangeRequest` targeting that gate remains `Open` or `Addressed` (it must be `Resolved`).

---

## 6. AI Refinement Assistant Integration

### Decision
AI Refinement Assistant v1 (`packages/refinement-assistant`) produces `ChangeProposal` objects stored in `.sitespec/proposals/<id>.json`.
Instead of applying changes directly, the proposal seamlessly becomes a `ReviewableTarget` under the review workflow:
$$\text{User Request} \longrightarrow \text{Change Proposal} \longrightarrow \text{Diff} \longrightarrow \text{Review Cycle} \longrightarrow \text{Approval} \longrightarrow \text{Apply}$$
- The proposal review assigns relevant reviewers.
- Reviewers inspect the diff using `@sitespec/blueprint-diff`.
- Once `Approved` according to the active strategy, the proposal becomes eligible for the `Apply` action, which invokes `approved-change-applier.ts` and commits a version into `@sitespec/version-history`.

---

## 7. Audit Trail & Activity Timeline Architecture

### Decision
- Storage: Append-only JSON Lines format `.sitespec/governance/audit-trail.jsonl` per project, with fast in-memory indexing.
- Immutability: Each entry contains `id`, `timestamp`, `actorId`, `role`, `action`, `targetType`, `targetId`, `beforeState`, `afterState`, `rationale`, and a deterministic `contentHash` chaining to the previous record.
- Activity Timeline: Aggregates audit entries into structured milestone events (`Version Created`, `Review Requested`, `Changes Requested`, `Version Approved`, `Version Rejected`, `Version Published`) for UI renderers and CLI timelines.

---

## 8. Notification Event Bus Architecture

### Decision
Implement a decoupled, in-memory `GovernanceEventBus` conforming to standard publish-subscribe contracts:
- Events: `ReviewRequested`, `ApprovalRequired`, `ChangesRequested`, `ApprovalGranted`, `ProposalRejected`, `ApprovalInvalidated`, `WorkflowCompleted`.
- Payload: Typed JSON containing event metadata, actor, target reference, timestamps, and actionable links.
- Extensibility: Out-of-the-box in-memory emitter with pluggable subscriber adapters for CLI notifications, file logs, webhooks, or future UI websockets.

