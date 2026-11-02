# Quickstart: Specification Timeline Explorer v1

This walkthrough shows how to explore project history, inspect point-in-time snapshots, query decision intelligence, and compare milestones via CLI and interactive web visualizer.

## 1. CLI Commands

### 1.1 List Project Timeline Milestones

```bash
# List all milestones chronologically
sitespec timeline list

# Output:
# [2026-10-28 09:15] [Discovery] ms_disc_01: Project Initialized (Alex Author)
# [2026-10-30 14:20] [Proposal]  ms_prop_04: AI Refinement: Careers Page (AI Assistant)
# [2026-10-31 10:00] [Review]    ms_rev_08: Review Started for Careers Blueprint (Sam Reviewer)
# [2026-10-31 16:30] [Approval]  ms_appr_12: Architecture & Content Gate Approved (Pat Approver)
# [2026-11-01 11:00] [Revision]  ms_ver_03: SiteSpec Revision 3 Committed (System)
```

### 1.2 Inspect Milestone & Decision Provenance

```bash
# Inspect a specific milestone
sitespec timeline inspect ms_appr_12

# Deep dive into element decision provenance
sitespec timeline why "/routes/careers"

# Output:
# Element: /routes/careers
# Introduced In: SiteSpec v3 (Milestone ms_ver_03)
# Originating Prompt: "Add careers page and recruitment FAQ"
# Change Rationale: "Company expansion requires dedicated talent acquisition route."
# Approved By: Pat Approver (Lead Architect) on 2026-10-31 16:30
# Gate: Architecture Blueprint Gate (Strategy: Mandatory Approver)
```

### 1.3 Compare Arbitrary Milestones

```bash
# Compare milestone 1 (initial baseline) with milestone 12 (post-careers expansion)
sitespec timeline compare ms_disc_01 ms_appr_12
```

---

## 2. Interactive Web Visualizer

Launch the timeline viewer in your browser:

```bash
sitespec visualize examples/veridian-peak-advisory.sitespec.yaml --view timeline --port 4200
```

Inside the visualizer:
- **Scrub the timeline**: Click any milestone node along the timeline bar to rewind the blueprint view to that exact historical snapshot.
- **Inspect Provenance**: Click on any blueprint node (page, component, or content entity) to open the Decision Intelligence drawer.
- **Diff Milestones**: Select two milestone pins to trigger side-by-side evolution diffing.

