# Quickstart & Validation Guide: Content Hydration & Headless CMS

**Feature**: Content Hydration & Headless CMS Adapters (`specs/013-content-hydration-headless-cms`)  
**Date**: 2026-11-08

This guide provides runnable scenarios verifying mock data hydration and headless CMS schema exports across archetypes.

---

## Scenario 1: Zero-Empty-State Mock Data Hydration in Astro Generator

### Goal
Compile a SiteSpec with dynamic collection routes (e.g. `/services/[slug]` or `/case-studies/[slug]`) and verify that rich sector-specific mock records are generated and rendered without empty placeholders or missing parameters.

### Execution
```bash
# 1. Run hydration test on an archetype specification with collections
npx vitest run packages/astro-generator/tests/hydration.test.ts
```

### Expected Outcome
- Mock data generator creates 3–5 records per collection with realistic domain content (titles, excerpts, content, images).
- Dynamic pages render with populated fields and breadcrumbs.
- Build completes cleanly with zero 404s or unpopulated token warnings.

---

## Scenario 2: WordPress + ACF + WPGraphQL Schema Export

### Goal
Verify that canonical SiteSpec content models compile into WordPress CPT registrations, ACF field group JSON files, and WPGraphQL schema definitions.

### Execution
```bash
# 1. Run WordPress adapter contract & export verification
npx vitest run packages/wordpress-adapter/tests/adapter-contract.test.ts
```

### Expected Outcome
- Generates `cpt-registration.php` with `show_in_graphql: true` and configured single/plural names.
- Emits `acf-json/group_{entity}.json` defining all custom fields with correct ACF types (`wysiwyg`, `image`, `relationship`, `repeater`).
- Emits GraphQL query fragments for each post type.

---

## Scenario 3: Multi-CMS Schema Compatibility (Payload & Sanity)

### Goal
Verify that canonical entity models compile into TypeScript collection configs for Payload CMS and document definitions for Sanity Studio.

### Execution
```bash
# 1. Run Payload CMS adapter tests
npx vitest run packages/payload-adapter/tests/contract.test.ts

# 2. Run Sanity adapter tests
npx vitest run packages/sanity-adapter/tests/contract.test.ts
```

### Expected Outcome
- Both adapters process canonical entity models and emit valid target schemas without syntax errors.

