# Implementation Plan: Portable Block Pattern Catalog & Registry Package

**Branch**: `feature/024-block-pattern-catalog` | **Date**: 2026-11-15 | **Spec**: [specs/024-block-pattern-catalog/spec.md](file:///Volumes/Sandbox/SiteSpec/specs/024-block-pattern-catalog/spec.md)

---

## 1. Summary

This plan establishes the foundation of SiteSpec's pattern ecosystem: `@sitespec/pattern-library`. It provides a centralized, portable catalog of canonical block definitions, visual variants, field schemas, and rich sample data that can be consumed by CMS adapters, frontend generators, and the Studio Visual Builder.

---

## 2. Technical Context

- **Language/Version**: TypeScript 5.5+, Node.js >= 20.0.0
- **Target Monorepo Packages**:
  - `packages/pattern-library` (New package: `@sitespec/pattern-library`)
  - `packages/adapter-framework` (Contract reference)
- **Testing Framework**: Vitest
- **Constraints**:
  - Zero external runtime dependencies.
  - Strict adherence to SiteSpec Constitution (portable specification, CMS-agnostic).

---

## 3. Constitution Check

| Principle | Check | Status | Notes |
| :--- | :--- | :---: | :--- |
| **I. The Specification Is The Product** | Are blocks specified declaratively? | **PASS** | Yes, schemas and variants are pure portable data. |
| **IV. Framework-Agnostic Design** | Can any frontend consume the catalog? | **PASS** | Yes, Astro, Next.js, or Svelte can render catalog blocks. |
| **V. CMS-Agnostic Design** | Can any CMS generate fields from the catalog? | **PASS** | Compatible with Payload, Sanity, WordPress. |
| **VI. Deterministic Generation** | Is sample data and schema query deterministic? | **PASS** | Pure functional lookups. |

---

## 4. Phase 0: Research & Key Design Decisions

See [specs/024-block-pattern-catalog/research.md](file:///Volumes/Sandbox/SiteSpec/specs/024-block-pattern-catalog/research.md):
- Established `@sitespec/pattern-library` as an independent package.
- Standardized `CatalogBlockDefinition` with category, variant options, and sample data.
- Defined 10 foundational categories with multi-variant options.

---

## 5. Phase 1: Data Model, Contracts & File Structure

### Artifacts Emitted
```text
specs/024-block-pattern-catalog/
├── spec.md               # User requirements & acceptance criteria
├── plan.md               # Implementation strategy (this file)
├── research.md           # Catalog architecture & taxonomy decisions
├── data-model.md         # Schema entities and category types
├── quickstart.md         # Developer verification steps
└── contracts/
    └── catalog.ts        # TypeScript interfaces for catalog & queries
```

### Proposed Codebase Changes
1. **`packages/pattern-library`** (New Package):
   - `package.json`, `tsconfig.json`: Monorepo package setup.
   - `src/types.ts`: `CatalogBlockDefinition`, `BlockCategory`, `BlockVariantOption`.
   - `src/definitions/`: Categorized block definitions (`hero.ts`, `features.ts`, `pricing.ts`, `testimonials.ts`, `cta.ts`, `team.ts`, `faq.ts`, `process.ts`, `social-proof.ts`, `rich-text.ts`).
   - `src/catalog.ts`: Registry aggregation and query API (`getBlockCatalog`, `getBlockDefinition`, `getBlocksByCategory`, `getBlockSampleData`).
   - `src/index.ts`: Package entry point.
   - `tests/catalog.test.ts`: Comprehensive test suite verifying all 10 categories, variant declarations, and sample data generation.
2. **`package.json`** (Root):
   - Ensure workspace references and clean builds.

---

## 6. Execution Gates & Validation
- Unit tests in `packages/pattern-library/tests/catalog.test.ts` passing.
- Full workspace test suite execution (`pnpm test`) passing with 100% green status.
