# Research & Design Decisions: Specification Timeline Explorer v1

**Feature**: Specification Timeline Explorer v1  
**Status**: Completed  
**Date**: 2026-11-02  

## 1. Package Partitioning & System Architecture

### Context & Challenge
The platform produces 5 major streams of historical and decision data:
1. `@sitespec/version-history`: Canonical specification revisions and snapshot trees (`.sitespec/versions/`).
2. `@sitespec/audit-trail`: Append-only, hash-chained ledger (`.sitespec/governance/audit-trail.jsonl`).
3. `@sitespec/review-workflow`: Active and archived review cycles (`.sitespec/governance/cycles/`).
4. `@sitespec/review-comments`: Threaded feedback, element pointers, and change request resolutions (`.sitespec/governance/comments/`).
5. `@sitespec/refinement-assistant`: AI refinement prompts, staged operations, rationale, and impact reports (`.sitespec/proposals/`).

The Timeline Explorer must synthesize these independent sources into a coherent project memory without modifying or polluting the underlying storage formats.

### Decision
We partition the functionality across two coordinated packages:
1. `packages/timeline-engine`: Core analytical package responsible for milestone correlation, point-in-time snapshot reconstruction, decision attribution tracing, and multi-milestone evolution diffing.
2. `packages/timeline-visualizer`: Interactive presentation layer providing HTML timeline scrubbing components for `@sitespec/blueprint-visualizer` and CLI query formatting.

### Rationale
- Decouples core data aggregation and snapshot querying from DOM/HTML rendering.
- `timeline-engine` is purely computational and headless, easily tested and reusable by API backends or CLI commands.
- `timeline-visualizer` stays aligned with the existing visualizer architecture (`@sitespec/blueprint-visualizer`), maintaining zero client-side framework bloat.

---

## 2. Milestone Correlation & Normalization Strategy

### Context & Challenge
Different subsystems emit events with varying schemas and timestamps. How do we ensure that a `ChangeProposal`, its corresponding `ReviewCycle`, its `ApprovalDecision`, and the resulting `VersionHistory` revision are correlated into an intelligible narrative rather than disconnected dots?

### Decision
Implement a multi-stage correlation pipeline in `TimelineAggregator`:
1. **Source Collectors**: Individual ingestors read from Version Store, Audit Ledger, Cycle Store, Comment Store, and Proposal Store.
2. **Correlation Key Matching**: Events share cross-references (e.g. `auditRecord.metadata.proposalId`, `cycle.targetVersion`, `revision.metadata.reviewCycleId`, or `contentHash`). The aggregator links these records into a primary `TimelineMilestone` with attached child events.
3. **Canonical Milestone Classification**: Each primary milestone is classified into one of:
   - `DISCOVERY`: Initial business profile or specification creation.
   - `PROPOSAL`: AI Refinement or user-initiated change proposal created.
   - `REVIEW`: Review requested, reviewer assigned, or discussions open.
   - `REVISION_REQUIRED`: Change request blockers submitted.
   - `APPROVAL`: Staged approval gate cleared or binding decision cast.
   - `REVISION_COMMITTED`: Canonical specification version committed.
   - `DEPLOYMENT`: Generator/adapter deployed an approved specification.
4. **Deterministic Ordering**: Ordered by ISO 8601 timestamp ascending, with secondary tie-breaking by audit ledger sequence index.

---

## 3. Point-in-Time Snapshot Reconstruction

### Context & Challenge
Users need to scrub back to any milestone and inspect the specification or blueprints as they existed at that instant.

### Decision
- If the milestone directly references a committed version in `@sitespec/version-history`, retrieve the immutable snapshot directly from the version store.
- If the milestone is a pre-merge `ChangeProposal`, reconstruct the virtual snapshot by taking the baseline specification and deterministically applying the proposal's `ProposedOperation[]` via a read-only dry-run applier.
- If an intermediate state has only an audit record, resolve the nearest preceding snapshot and display the point-in-time state with clear provenance.

---

## 4. Element-Level Decision Provenance ("Why Does This Exist?")

### Context & Challenge
Stakeholders clicking a route, component, or content entity need immediate answers to: *Who requested this? Why was it added? Who approved it?*

### Decision
Implement `DecisionProvenanceService`:
- Given an element path (e.g. `/routes/2` or `/entities/team_member`), query all milestones that touched this path or sub-paths.
- Trace backward to identify:
  1. The originating prompt or user intent.
  2. The planner's change rationale note.
  3. The reviewer comments and resolved change requests on that specific path.
  4. The approver who signed off on the gate containing this element.
- Return a compact, human-readable `DecisionProvenance` bundle.

---

## 5. Multi-Milestone Evolution Diffing

### Context & Challenge
Stakeholders want to compare two distant milestones (e.g. Milestone #4 vs Milestone #15) to see high-level architectural drift.

### Decision
- Leverage `@sitespec/diff-engine` and `@sitespec/blueprint-diff`.
- `MilestoneComparator` reconstructs snapshot A and snapshot B, feeds them into `DiffEngine.diff()`, and layers on domain-level change classification (Breaking, Additive, Cosmetic) and blast-radius summaries.
- Renders as unified or split diffs with milestone badge headers.

---

## 6. Visualizer & CLI Integration

### Decision
- Register view `"timeline"` in `globalRegistry` within `@sitespec/blueprint-visualizer`.
- Visual components include:
  - Horizontal/vertical timeline track with milestone icons, author avatars, and status badges.
  - Interactive filter bar (Filter by Milestone Type, Actor, Blueprint track).
  - Time scrubber allowing instant preview of point-in-time data.
  - Side-drawer for detailed Decision Intelligence inspection.
- CLI router in `src/cli/sitespec.ts`:
  - `sitespec timeline list [--limit <n>] [--type <type>]`
  - `sitespec timeline inspect <milestoneId>`
  - `sitespec timeline compare <milestoneA> <milestoneB>`

