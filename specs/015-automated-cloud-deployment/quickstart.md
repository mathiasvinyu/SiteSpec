# Quickstart: Phase 7 Automated Deployment & Quality Budget CI Validation

This guide outlines runnable scenarios to validate Phase 7 cloud deployment config generation, edge packaging, and automated quality budget auditing.

---

## Scenario 1: Cloudflare Pages Configuration & Edge Packaging

### Objective
Verify that `CloudflarePagesAdapter` generates valid `wrangler.toml` and `_headers` / `_redirects` files from a deployment profile.

### Execution
```bash
npx vitest run packages/cloudflare-adapter/tests/deployment.test.ts
```
Expected: Configuration files match Cloudflare Pages specifications, routing rules are intact, and pre-flight checks pass.

---

## Scenario 2: Vercel & Netlify Adapter Packaging

### Objective
Verify that `VercelAdapter` and `NetlifyAdapter` generate compliant `vercel.json` and `netlify.toml` configurations with security headers and rewrites.

### Execution
```bash
npx vitest run packages/vercel-adapter/tests/deployment.test.ts
npx vitest run packages/netlify-adapter/tests/deployment.test.ts
```
Expected: Both adapters emit platform-compliant syntax and pre-flight validations succeed.

---

## Scenario 3: Automated Quality Budget Gate Enforcement

### Objective
Verify that the `QualityAuditEngine` evaluates build artifacts against strict score budgets (Performance 95, Accessibility 100, SEO 100) and blocks sub-standard releases.

### Execution
```bash
npx vitest run packages/deployment-adapter/tests/quality-budget.test.ts
```
Expected:
- Sites meeting the budget pass with detailed score summaries.
- Sites with simulated accessibility or SEO regressions fail the gate with explicit failure diagnostics.

---

## Scenario 4: Full Monorepo Regression Suite

Run the full monorepo test suite:
```bash
npx vitest run
```
Expected: All suites across all packages pass with 0 errors.

