# Specification Timeline Explorer Guide (v1)

The **Specification Timeline Explorer** serves as the historical memory and decision intelligence layer for SiteSpec projects.

In accordance with the foundational doctrine:
> **The Specification Is The Product.**
> A project is not a transient bundle of code, but an evolving, version-controlled, auditable specification whose decisions can be traced, reconstructed, and verified across months.

---

## 1. System Architecture

The Timeline Explorer connects 5 independent subsystems without data duplication:
- `@sitespec/version-history`: Canonical specification revisions.
- `@sitespec/audit-trail`: Tamper-evident, hash-chained audit ledgers.
- `@sitespec/review-workflow`: Staged approval gates and review cycles.
- `@sitespec/review-comments`: Threaded feedback and element-anchored change requests.
- `@sitespec/refinement-assistant`: AI refinement prompts and staged change proposals.

### Packages
- `packages/timeline-engine`: Core data aggregation, snapshot reconstruction, provenance tracing, and evolution diffing.
- `packages/timeline-visualizer`: Interactive HTML scrubber for `@sitespec/blueprint-visualizer` and CLI commands.

---

## 2. CLI Usage

### 2.1 List Project Timeline
```bash
sitespec timeline list
```
Prints the chronological milestone sequence with categories (`Discovery`, `Proposal`, `Review`, `Approval`, `Revision Committed`, `Deployment`).

### 2.2 Inspect Specific Milestone
```bash
sitespec timeline inspect <milestoneId>
```
Displays actor, target version, content hash, snapshot availability, and summary notes.

### 2.3 Decision Intelligence ("Why Does This Exist?")
```bash
sitespec timeline why "/routes/careers"
```
Answers *Who* requested an element, *What* prompted it, *What* change rationale was recorded, *What* review comments were addressed, and *Who* approved the gate.

---

## 3. Interactive Web Visualizer

Run the visualizer with the timeline view:
```bash
sitespec visualize examples/veridian-peak-advisory.sitespec.yaml --view timeline --port 4200
```

Features:
- **Interactive Scrubber**: Scrub back to any historical milestone.
- **Milestone Cards**: Visual status badges and touched target specifications.
- **Decision Intelligence Drawer**: Element-level attribution and reviewer discussions.

