# Quickstart: Phase 6 Interactive Web Applications Validation

This guide outlines runnable scenarios to validate Phase 6 interactive capabilities: dynamic wizards, instant faceted search, and client portal blueprints.

---

## Prerequisites
- Node.js 20+
- Monorepo dependencies installed (`pnpm install`)
- Project root: `/Volumes/Sandbox/SiteSpec`

---

## Scenario 1: Multi-Step Interactive Form Compilation & Validation

### Objective
Verify that a multi-step intake wizard spec compiles into an accessible, responsive wizard component with validation and submission wiring.

### Execution
1. Run wizard unit and compiler tests:
   ```bash
   npx vitest run packages/astro-generator/test/interactive-forms.test.ts
   ```
2. Verify:
   - Step navigation advances only when current step inputs satisfy validation.
   - Accessible ARIA indicators (`aria-invalid`, `aria-describedby`, `role="progressbar"`) are rendered.
   - Form submission dispatches a payload to `/api/submit-form` or target webhook.

---

## Scenario 2: Instant Search & Faceted Filtering

### Objective
Verify that search indices and filter facet controls compile and execute client-side instant searches over hydrated collections.

### Execution
1. Run search and facet compiler tests:
   ```bash
   npx vitest run packages/astro-generator/test/search-filter.test.ts
   ```
2. Verify:
   - Querying a keyword (e.g. "Advisory" or "Surgery") returns only matching entity cards.
   - Selecting a facet tag narrows down the card list instantly.
   - Clearing filters restores the complete collection view.

---

## Scenario 3: Client Portal Blueprint & Auth Gate Routing

### Objective
Verify that portal layouts compile into protected views with navigation bars, telemetry cards, document tables, and session guards.

### Execution
1. Run portal compiler tests:
   ```bash
   npx vitest run packages/astro-generator/test/client-portal.test.ts
   ```
2. Verify:
   - Portal route generates protected layout (`/portal/index.astro`, `/portal/documents.astro`).
   - Unauthenticated access redirects to `/login`.
   - Metric widgets render bound values.

---

## Scenario 4: Full End-to-End Suite Verification

Run the entire monorepo test suite to ensure no regressions:
```bash
npx vitest run
```
Expected: All suites pass with 0 failures.

