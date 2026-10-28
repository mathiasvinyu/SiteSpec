# Quickstart & Validation Guide: SiteSpec v1 (`001-define-sitespec-v1`)

**Branch**: `001-define-sitespec-v1` | **Date**: 2026-10-28 | **Spec**: [spec.md](./spec.md) | **Data Model**: [data-model.md](./data-model.md) | **Contracts**: [validator-and-adapter-api.md](./contracts/validator-and-adapter-api.md)

## Prerequisites

- **Node.js**: `>= 20.x` (verified locally on `v26.11.0`)
- **npm**: `>= 10.x`
- Zero external services (no WordPress, Cloudflare, or LLM API keys required per `Constitution Section 9.2`).

## Setup Commands

```bash
npm install
npm run build
```

---

## End-to-End Validation Scenarios

### Scenario 1: Validate the Canonical Business Website Blueprint (`User Story 1` & `User Story 2`)

Validates the reference multi-page B2B website specification (`examples/veridian-peak-advisory.sitespec.yaml`) through all three deterministic validation stages (`VAL-SYN`, `VAL-REF`, `VAL-CON`) and verifies its content hash.

```bash
npx sitespec validate examples/veridian-peak-advisory.sitespec.yaml --verify-hash
```

**Expected Outcome**:
- Exit code `0`
- `valid: true`, `readyForGeneration: true`
- `0` errors across `VAL-SYN`, `VAL-REF`, and `VAL-CON`
- WCAG-AA contrast targets verified mathematically for all light-mode surface/text pairs (`VAL-CON-005`)

---

### Scenario 2: Catch Broken Cross-References, Cycles & Implementation Leaks (`VAL-SYN-005`, `VAL-REF-002..004`, `VAL-CON-001..005`)

Run the automated test suite covering all negative and edge-case fixtures:
- Implementation leakage (`astro_template`, `acf_field_group`, `client:load`, `<script>` in `richText`) rejected by `VAL-SYN-005`
- Unrecognized keys in component `props` or nested composite fields (`depth > 1`) rejected by `VAL-SYN-004`
- Dangling `contentTypeId`, `pageId`, `templateId`, `formId`, or `fieldMapping` rejected by `VAL-REF-002` / `VAL-REF-003`
- Circular `page.parentId` or `taxonomy.terms` hierarchies rejected by `VAL-REF-004`
- Route pattern collisions (`/services/consulting` vs. `/services/{slug}`) and failing WCAG contrast pairs rejected by `VAL-CON-002` / `VAL-CON-005`

```bash
npm test
```

**Expected Outcome**:
- 100% of unit, contract, and golden-fixture tests pass in `< 3 seconds`.

---

### Scenario 3: Verify Multi-Stack Adapter Pre-Flight Compatibility (`User Story 3`)

Tests the identical `veridian-peak-advisory.sitespec.yaml` blueprint against two independent stack capability manifests (e.g., Stack A: Astro + WordPress/ACF + Cloudflare; Stack B: Next.js + Sanity + Vercel) using the contract defined in [validator-and-adapter-api.md](./contracts/validator-and-adapter-api.md).

```bash
npx sitespec check-compat examples/veridian-peak-advisory.sitespec.yaml --manifest tests/fixtures/manifests/stack-astro-wp.json
npx sitespec check-compat examples/veridian-peak-advisory.sitespec.yaml --manifest tests/fixtures/manifests/stack-nextjs-sanity.json
```

**Expected Outcome**:
- Both commands exit `0` with `compatible: true` and `unmetCapabilities: []`, proving zero-touch stack portability without modifying the SiteSpec document.

---

### Scenario 4: Verify Schema Export & Forward-Compatibility Migration (`User Story 4`)

Deterministically regenerates [sitespec.schema.json](./contracts/sitespec.schema.json) from the canonical model and verifies lossless forward migration (`1.0.0 -> 1.1.0`) and `extensions` preservation.

```bash
npx sitespec export-schema --out schemas/v1/sitespec.schema.json
```

**Expected Outcome**:
- `schemas/v1/sitespec.schema.json` matches the contract schema with zero diff.

