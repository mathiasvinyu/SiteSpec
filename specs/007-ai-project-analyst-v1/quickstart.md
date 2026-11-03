# Quickstart: AI Project Analyst v1

This guide demonstrates how to interact with the AI Project Analyst to query project architecture, recent activity, blocked approvals, unused entities, risk hotspots, and business objective coverage.

---

## 1. Running Deterministic Audits via CLI

The CLI provides instant, deterministic commands for common strategic questions without requiring LLM generation:

### 1.1 Unused Entity Detection
Scan the active specification and blueprints to identify orphaned models, unused fields, or unreferenced components:
```bash
node dist/cli/sitespec.js analyst unused
```

**Expected output:**
```text
=== Unused Entity Audit ===
Status: 2 unused entities detected
- Content Model 'CaseStudy' (packages/content-blueprint): 0 references in page templates
- Field 'legacyAuthorId' in Content Model 'Article': 0 bindings
```

### 1.2 Blocked Approvals Inspection
List all pending approval cycles, missing signatures, and blocking comment threads:
```bash
node dist/cli/sitespec.js analyst blocked
```

**Expected output:**
```text
=== Blocked Approvals Audit ===
Cycle: cycle_architecture_blueprint_001
Target: Architecture Blueprint
Status: BLOCKED
Pending Roles: [Lead Architect]
Blocking Feedback:
- [Mathias Vinyu]: "Need fallback SEO meta fields before signing off."
```

### 1.3 Business Objective Coverage Audit
Verify which business goals have been translated into pages, sections, or components:
```bash
node dist/cli/sitespec.js analyst objectives
```

**Expected output:**
```text
=== Objective Coverage Audit ===
Coverage: 80% (4/5 Objectives Supported)
- [OBJ-1] Lead Generation: FULLY_SUPPORTED (Mapped: /contact, /quote)
- [OBJ-2] Talent Acquisition: UNSUPPORTED (No careers or job listing section found)
```

### 1.4 Risk Hotspot Assessment
Identify high-churn, heavily debated, or complex specification areas:
```bash
node dist/cli/sitespec.js analyst risks
```

**Expected output:**
```text
=== Risk Hotspot Assessment ===
Overall Risk Level: MEDIUM
- [HIGH] Navigation Hierarchy: High churn (6 revisions in 48h) + 3 open review comments
- [MEDIUM] E-Commerce Checkout: Missing fallback state in payment component contract
```

---

## 2. Interactive Natural Language Q&A

Submit arbitrary questions directly to the AI Project Analyst:

```bash
# Ask about structural rationale
node dist/cli/sitespec.js analyst ask "Why is this project structured this way?"

# Ask about recent changes
node dist/cli/sitespec.js analyst ask "What changed recently?"
```

**Expected output:**
```text
Analyst Response:
The project is structured around a modular, domain-driven architecture following
the SiteSpec canonical schema.

Key Reasons:
1. Separation of Concerns: Architecture, Content, and Design are isolated into distinct blueprints.
2. Portability: Content models are CMS-agnostic, enabling regeneration across Astro and WordPress.

Citations:
- [SPEC] Constitution Principle XI: Separation Of Concerns
- [TIMELINE] Milestone 1: Initial Business Discovery & Information Architecture
```

