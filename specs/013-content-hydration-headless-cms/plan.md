# Implementation Plan: Phase 5 – Content Hydration & Headless CMS Adapters

**Branch**: `phase5-content-hydration-headless-cms` | **Date**: 2026-11-08 | **Spec**: [spec.md](./spec.md)

**Input**: Feature specification from `/specs/013-content-hydration-headless-cms/spec.md`

## Summary

Phase 5 equips the SiteSpec platform with automated mock data hydration and headless CMS synchronization. It accomplishes two core objectives:
1. **Zero-Empty-State Mock Data Hydration**: Eliminates blank static wireframes by deterministically generating domain-specific seed records (Accounting, Veterinary, SaaS, Enterprise) for dynamic collection routes (`/services/[slug]`, `/case-studies/[slug]`).
2. **Headless CMS Synchronization**: Compiles canonical SiteSpec content models directly into WordPress Custom Post Types, ACF field groups (JSON + PHP), WPGraphQL schemas, Payload CMS collections, and Sanity Studio schemas.

---

## Technical Context

**Language/Version**: TypeScript 5.3+ / Node.js 20+  
**Primary Dependencies**: Vitest, Astro (generator target), Zod / JSON Schema (spec validation), WPGraphQL / ACF schemas  
**Storage**: Static JSON fixtures, generated file bundles, ACF JSON definitions  
**Testing**: Vitest (`npx vitest run`)  
**Target Platform**: Monorepo packages (`@sitespec/astro-generator`, `@sitespec/content-model`, `@sitespec/wordpress-adapter`, `@sitespec/payload-adapter`, `@sitespec/sanity-adapter`)  
**Project Type**: Monorepo compilation engines & CMS adapters  
**Performance Goals**: Hydrate and generate mock data across 10 validation archetypes in < 15 seconds  
**Constraints**: 100% deterministic seeding (no random data drift across CI runs), zero AI generation during build time (Constitution Principle VI), strict CMS-agnostic canonical models (Constitution Principle V)  
**Scale/Scope**: 10 factory validation archetypes, 5 supported CMS export targets, zero runtime regressions  

---

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

| Principle | Check | Status |
|-----------|-------|--------|
| **I. The Specification Is The Product** | Content models and seed schemas originate exclusively in canonical SiteSpec; code and CMS configs are compiled outputs. | **PASS** |
| **II. Specification First** | Content models, entity structures, and mock data contracts are specified before adapter code generation. | **PASS** |
| **III. Single Source Of Truth** | CMS schemas and seed datasets are strictly derived; no manual CMS editing is required to keep them in sync. | **PASS** |
| **IV. Framework-Agnostic Design** | Entities and mock data representations are defined using abstract types (`string`, `markdown`, `media`, `reference`). | **PASS** |
| **V. CMS-Agnostic Design** | Canonical content definitions do not leak WordPress, ACF, Payload, or Sanity specifics. | **PASS** |
| **VI. Deterministic Generation** | Mock data and CMS exports are generated via deterministic rule engines and stable hash seeds—zero runtime LLM calls. | **PASS** |
| **VIII. Replaceable Adapters** | WordPress, Payload, and Sanity operate as modular, interchangeable adapters implementing common CMS interfaces. | **PASS** |

**Constitution Evaluation**: All gates passed with zero violations.

---

## Project Structure

### Documentation (this feature)

```text
specs/013-content-hydration-headless-cms/
├── spec.md              # Feature specification
├── plan.md              # Implementation plan
├── research.md          # Technical research & architectural decisions
├── data-model.md        # Entity definitions & relational mapping rules
├── quickstart.md        # Validation scenarios & execution guide
├── contracts/           # API and adapter contract interfaces
│   ├── hydration-contract.ts
│   └── cms-adapter-contract.ts
└── checklists/
    └── requirements.md  # Quality checklist
```

### Source Code (repository root)

```text
packages/
├── content-model/
│   └── src/
│       ├── hydration/
│       │   ├── mock-generator.ts     # Domain-aware mock data engine
│       │   ├── sector-dictionaries/  # Dictionaries for accounting, veterinary, saas, etc.
│       │   └── relational-resolver.ts# Relational integrity & foreign key resolver
│       └── types.ts
├── astro-generator/
│   └── src/
│       ├── pipeline/
│       │   └── 03-resolve-routes.ts  # Updated to link mock records to dynamic routes
│       └── generator.ts
├── wordpress-adapter/
│   └── src/
│       ├── generators/
│       │   ├── cpt-generator.ts      # WordPress register_post_type generator
│       │   ├── acf-generator.ts      # ACF JSON & PHP field group generator
│       │   └── graphql-generator.ts  # WPGraphQL schema & query fragments
│       └── adapter.ts
├── payload-adapter/
│   └── src/
│       ├── generators/
│       │   └── collection-generator.ts
│       └── adapter.ts
└── sanity-adapter/
    └── src/
        ├── generators/
        │   └── schema-generator.ts
        └── adapter.ts
```

**Structure Decision**: Implemented cleanly across existing packages without creating unnecessary top-level directories, honoring the monorepo's architectural boundaries.

---

## Complexity Tracking

*No constitutional violations; no additional complexity justification required.*
