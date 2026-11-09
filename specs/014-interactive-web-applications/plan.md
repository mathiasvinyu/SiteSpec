# Implementation Plan: Phase 6 Interactive Web Applications (Beyond Static Sites)

**Branch**: `phase6-interactive-web-applications` | **Date**: 2026-11-09 | **Spec**: [spec.md](./spec.md)

**Input**: Feature specification from `/specs/014-interactive-web-applications/spec.md`

---

## Summary

Phase 6 elevates SiteSpec from static brochureware and content-hydrated sites to full-featured interactive web applications. It implements three core application features:
1. **Dynamic Multi-Step Forms & Intake Wizards**: Compiles interactive estimator and onboarding wizards with step validation, conditional branches, client draft preservation, and webhook delivery.
2. **Instant Search & Faceted Filtering**: Compiles client-side search indices and multi-facet filtering over hydrated collections with instant UI updates (< 100ms) and accessible empty states.
3. **Client Portal & Dashboard Blueprints**: Compiles authenticated portal layouts with navigation rails, telemetry/metrics widgets, document download tables, and session guard gates.

---

## Technical Context

**Language/Version**: TypeScript 5.3+ / Node.js 20+  
**Primary Dependencies**: Astro (hybrid/SSR compilation), Vitest, Zod / JSON Schema, Pagefind / lightweight client search index  
**Storage**: Static search index fixtures, LocalStorage draft caching, serverless API proxy endpoints  
**Testing**: Vitest (`npx vitest run`)  
**Target Platform**: Monorepo packages (`@sitespec/astro-generator`, `@sitespec/content-model`, `@sitespec/architecture-blueprint`)  
**Project Type**: Monorepo application compilation engine & interactive generators  
**Performance Goals**: Instant search and facet updates in < 100ms; multi-step wizard step transition in < 50ms; zero layout shift  
**Constraints**: 100% WCAG-AA compliance for all form inputs and interactive filters; deterministic generation (Principle VI); framework-agnostic models (Principle IV)  
**Scale/Scope**: Support 10 validation archetypes, multi-step wizards up to 10 steps, catalogs up to 1,000 items  

---

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

| Principle | Check | Status |
|-----------|-------|--------|
| **I. The Specification Is The Product** | Form structures, filter facets, and portal layouts are fully declared in canonical SiteSpec. Source code is compiled output. | **PASS** |
| **II. Specification First** | Schemas and contracts are designed and validated prior to code generation. | **PASS** |
| **III. Single Source Of Truth** | Webhook targets, search fields, and portal views derive directly from the specification. | **PASS** |
| **IV. Framework-Agnostic Design** | Abstract interactive models (`InteractiveFormSpec`, `SearchFilterSpec`, `PortalBlueprintSpec`) do not bind to any single UI framework. | **PASS** |
| **VI. Deterministic Generation** | Form components, search indices, and dashboard templates compile identically without non-deterministic AI code synthesis at build time. | **PASS** |
| **VIII. Replaceable Adapters** | Webhook receivers, search indexing backends, and auth guards use standard protocols. | **PASS** |
| **XII. Vendor Independence** | Form submissions and portals work with generic HTTP webhooks and standard session cookies/tokens. | **PASS** |

**Constitution Evaluation**: All gates passed with zero violations.

---

## Project Structure

### Documentation (this feature)

```text
specs/014-interactive-web-applications/
├── spec.md              # Feature specification
├── plan.md              # Implementation plan (/speckit-plan output)
├── research.md          # Technical research & architectural decisions
├── data-model.md        # Entity schemas & relationship definitions
├── quickstart.md        # Validation scenarios & test executions
├── contracts/           # TypeScript contract interfaces
│   └── interactive-app-contract.ts
└── checklists/
    └── requirements.md  # Quality checklist
```

### Source Code (repository root)

```text
packages/
├── content-model/
│   └── src/
│       ├── interactive/
│       │   ├── form-schema.ts          # Zod / schema for interactive forms
│       │   ├── search-filter-schema.ts # Schema for search & faceted filters
│       │   └── portal-schema.ts        # Schema for client portal blueprints
│       └── index.ts
└── astro-generator/
    └── src/
        ├── generators/
        │   ├── interactive-form-generator.ts # Compiles multi-step wizards & validation
        │   ├── search-filter-generator.ts    # Compiles instant search & faceted filter islands
        │   └── portal-generator.ts           # Compiles client dashboard & protected layouts
        ├── templates/
        │   ├── wizard.astro                  # Reusable accessible wizard component template
        │   ├── search-filter.astro           # Reusable search & facet component template
        │   ├── portal-layout.astro           # Authenticated portal layout template
        │   └── api-submit-form.ts            # Serverless API endpoint for form proxying
        └── generator.ts
```

**Structure Decision**: Integrated directly into `@sitespec/content-model` for canonical schemas and `@sitespec/astro-generator` for compilation, preserving monorepo cohesion and avoiding redundant packages.

---

## Complexity Tracking

| Violation | Why Needed | Simpler Alternative Rejected Because |
|---|---|---|
| None | All designs conform to core architectural guidelines | N/A |
