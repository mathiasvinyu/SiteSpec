# Quickstart Guide: Specification Factory Validation Program v1

**Feature**: Specification Factory Validation Program v1
**Status**: Ready for Verification
**Date**: 2026-11-04

---

## 1. Prerequisites

- Node.js >= 18 (Current environment: v26.11.0)
- Repository dependencies installed (`npm install`)
- Working tree on branch `specification-factory-validation-program-v1`

---

## 2. Running the 10-Project Validation Program

### 2.1 Run the Full Test Matrix via Test Suite
You can execute the automated test matrix covering all 10 projects, scoring dimensions, and the dashboard reporter:

```bash
npx vitest run tests/matrix/factory-validation-program.test.ts
```

Expected output:
- 10 complete project lifecycles simulated/executed
- Dimensional scores calculated for all 10 archetypes
- 4 Refinement scenarios tested (`add-careers`, `add-location`, `improve-lead-gen`, `add-resource-library`)
- Validation dashboard summary rendered with zero unclassified findings

---

### 2.2 Run a Single Project Lifecycle via CLI
To run a single industry archetype through the complete lifecycle pipeline:

```bash
npx tsx src/cli/sitespec.ts validate:project --id acc-firm-ledger --adapter astro --refine add-careers
```

Expected output:
```text
[Validation Lifecycle: acc-firm-ledger (Accounting Firm)]
  1. Discovery: Complete (Tax & Advisory intents mapped)
  2. Architecture: Complete (7 pages, 2 orphan warnings resolved)
  3. Content Model: Complete (TeamMember, Service, CaseStudy)
  4. Design System: Complete (Corporate Navy / Slate tokens)
  5. SiteSpec: Validated (Syntactic: PASS, Semantic: PASS)
  6. Review: Approved (Governance Gate: Passed)
  7. Generation: Complete (14 Astro components emitted)
  8. Deployment Smoke Test: PASS (0 build errors)
  9. Refinement Mutation (add-careers): Impact verified, Diff clean

Overall Quality Score: 94/100 (PASS)
- Planning Quality: 95/100
- SiteSpec Quality: 98/100
- Generated Site Quality: 96/100
- Accelerator Quality: 90/100
- AI Refinement Quality: 91/100
```

---

### 2.3 Generate and View the Validation Dashboard v1
To generate the aggregated summary across all 10 projects and inspect systemic discoveries:

```bash
npx tsx src/cli/sitespec.ts validate:dashboard --out report/validation-dashboard.json
```

Output:
- Displays summary table with Sector, Projects, Overall Score, Failure logs
- Displays systemic findings categorized into:
  - Missing Planning Patterns (e.g. Memberships, Franchises, Event Ticketing)
  - Weak/Generic Accelerators
  - SiteSpec Schema Gaps
  - UX Review Gate Recommendations

