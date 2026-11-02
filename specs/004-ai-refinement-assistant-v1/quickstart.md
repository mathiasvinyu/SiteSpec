# Quickstart: AI Refinement Assistant v1

This guide explains how to use the AI Refinement Assistant to evolve and refine a SiteSpec project using natural language requests without directly mutating approved production specifications.

---

## 1. Prerequisites

Ensure your project has an existing SiteSpec specification (e.g. generated via `sitespec generate:blueprints` and `sitespec assemble`).

```bash
# Check current project status and active revision
sitespec status
```

---

## 2. Requesting a Refinement via CLI

Submit a natural language refinement request using the `sitespec refine` command:

```bash
# Request adding a careers section with job listings
sitespec refine "Add a Careers page with job listings and department categories"
```

### What Happens Behind the Scenes:
1. **Intent Analysis**: The assistant classifies your request as a `MULTI_BLUEPRINT_CHANGE` affecting both `ArchitectureBlueprint` and `ContentModel`.
2. **Change Planning**: The assistant drafts a structured `ChangeProposal` containing atomic operations:
   - `+ Page: Careers (/careers)`
   - `+ NavigationItem: Careers (Header)`
   - `+ Entity: JobListing (title, department, location, description, applyUrl)`
   - `+ Taxonomy: JobDepartment`
3. **Change Rationale**: Each recommendation includes contextual business and architectural reasons.
4. **Blueprint Impact Analysis**: The system maps the blast radius (e.g. Astro template needed, ACF field group needed).
5. **Semantic Diff**: The CLI displays a side-by-side semantic diff between your current revision and the proposed changes.

---

## 3. Reviewing and Approving Proposals

The CLI provides an interactive prompt:

```text
? How would you like to proceed with this proposal (prop_c89b21)?
  [A] Approve & Apply (Creates new revision)
  [R] Reject Proposal (Discards proposal, keeps spec unchanged)
  [C] Request Changes (Provide follow-up natural language feedback)
  [D] View Detailed Diff
  [Q] Quit (Leave proposal in pending review state)
```

Alternatively, you can manage proposals explicitly via subcommands:

```bash
# List all pending and historical proposals
sitespec proposals list

# Inspect a specific proposal with impact analysis and rationales
sitespec proposals show prop_c89b21

# Inspect the semantic diff against the current revision
sitespec proposals diff prop_c89b21

# Reject a proposal
sitespec proposals reject prop_c89b21 --reason "Deferring hiring until Q3"

# Approve and apply a proposal to commit a new specification revision
sitespec proposals apply prop_c89b21
```

---

## 4. Verifying Lineage and Traceability

Once approved, a new revision (e.g. `v1.1.0`) is created with an immutable audit trail:

```bash
# View the version history and refinement lineage
sitespec history

# Inspect lineage for a specific entity
sitespec inspect entity JobListing --lineage
```
Output:
```text
Entity: JobListing
Origin: Refinement Proposal prop_c89b21
Requested By: user@company.com
Prompt: "Add a Careers page with job listings and department categories"
Approved By: Lead Architect
Applied At: 2026-11-01T13:30:00Z
```

