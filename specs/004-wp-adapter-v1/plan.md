# Implementation Plan: WordPress Adapter v1

**Branch**: `phase3-wp-headless-cms-integration` | **Date**: 2026-10-29 | **Spec**: [specs/004-wp-adapter-v1/spec.md](spec.md)

**Input**: Feature specification from `/specs/004-wp-adapter-v1/spec.md` with abstract intermediate model strategy.

## Summary

Implement `WordPress Adapter v1` (`packages/wordpress-adapter`), transforming validated SiteSpec content models into native WordPress structures (Custom Post Types, Taxonomies, Navigation Menus, Global Settings, and Native Relationships). Following the constitutional principle that "The Specification Is The Product", the adapter strictly decouples semantic mapping from PHP code generation by compiling first to an **Intermediate WordPress Model Definition (`WP-IR`)**, and subsequently using a deterministic renderer to emit a drop-in WordPress plugin (`sitespec-content-model`) and `manifest.json`.

## Technical Context

**Language/Version**: TypeScript 5.5+ (Node.js >= 20.0.0, ESM)  
**Primary Dependencies**: `@sitespec/core` (workspace dependency), `zod` (runtime schema validation)  
**Storage**: File-system based artifact emission (in-memory bundle & optional disk writer)  
**Testing**: `vitest` (unit tests, validation checks, golden snapshot tests)  
**Target Platform**: Node.js execution environment; output runs on WordPress Core 6.0+  
**Project Type**: Workspace compiler / adapter package (`packages/wordpress-adapter`)  
**Performance Goals**: < 100ms compilation time for standard 50-entity brochure specifications  
**Constraints**: Zero PHP runtime dependencies required during compilation; 100% deterministic output; zero ACF dependency  
**Scale/Scope**: Up to 100 entities, 50 taxonomies, multi-level navigation trees, and complex settings models  

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

| Principle | Check | Status | Notes |
|-----------|-------|:------:|-------|
| **I. The Specification Is The Product** | Generated WordPress structures derive purely from SiteSpec; no CMS state acts as source of truth. | **PASS** | Adapter is a pure one-way compiler. |
| **II. Specification First** | WordPress mapping schema defined before implementation. | **PASS** | Formal WP-IR intermediate model defined in `data-model.md`. |
| **III. Single Source Of Truth** | WordPress admin edits are not authoritative; regeneration replaces files idempotently. | **PASS** | All generated files feature anti-tampering warnings. |
| **IV. Framework-Agnostic Design** | Core SiteSpec remains framework-agnostic. | **PASS** | Core schema unchanged; mapping is isolated inside `packages/wordpress-adapter`. |
| **V. CMS-Agnostic Design** | Abstract content models remain decoupled from WordPress internals. | **PASS** | SiteSpec does not contain WordPress or ACF syntax. |
| **VI. Deterministic Generation Over AI** | Output is produced by pure TypeScript compilers, zero AI completion calls. | **PASS** | 100% deterministic AST/IR generation. |
| **VIII. Replaceable Adapters** | WordPress is an interchangeable adapter behind clean interfaces. | **PASS** | `WP-IR` and renderer can be swapped for other CMS adapters without touching core. |
| **X. Regenerable Websites** | Identical inputs produce byte-for-byte identical output. | **PASS** | Verified via golden snapshot testing. |
| **XI. Separation Of Concerns** | Clear boundary between SiteSpec AST, intermediate WP-IR, and output PHP/JSON. | **PASS** | Two-stage compilation strictly enforced. |
| **Non-Negotiable Constraints** | No direct AI code gen, no tight coupling, no ACF leakage, no source inversion. | **PASS** | All non-negotiable constraints observed. |

## Project Structure

### Documentation (this feature)

```text
specs/004-wp-adapter-v1/
├── plan.md              # This implementation plan
├── research.md          # Architectural decisions & research findings
├── data-model.md        # Intermediate WordPress Model Definition (WP-IR)
├── quickstart.md        # Runnable verification and usage guide
├── contracts/
│   └── public-api.md    # Public TypeScript API contracts
└── checklists/
    └── requirements.md  # Quality validation checklist
```

### Source Code (repository root)

```text
packages/wordpress-adapter/
├── package.json
├── tsconfig.json
├── src/
│   ├── index.ts                 # Public API exports
│   ├── types.ts                 # WordPress Model Definition & options types
│   ├── normalizer/
│   │   ├── index.ts             # Orchestrates SiteSpec -> WP-IR transformation
│   │   ├── post-types.ts        # Entity -> CPTDefinition mapper
│   │   ├── taxonomies.ts        # Taxonomy -> TaxonomyDefinition mapper
│   │   ├── navigation.ts        # Navigation -> NavigationDefinition mapper
│   │   ├── settings.ts          # Global settings & business info mapper
│   │   └── relationships.ts     # Native relationships (parent-child, meta)
│   ├── validators/
│   │   ├── index.ts             # Pre-flight constraint checker
│   │   ├── reserved-words.ts    # WordPress core reserved names dictionary
│   │   └── slug-rules.ts        # Length and formatting validation
│   ├── renderers/
│   │   ├── index.ts             # Renders WP-IR to file bundle
│   │   ├── php/
│   │   │   ├── plugin-header.ts # Main plugin.php generator
│   │   │   ├── post-types.ts    # inc/post-types.php generator
│   │   │   ├── taxonomies.ts    # inc/taxonomies.php generator
│   │   │   ├── navigation.ts    # inc/navigation.php generator
│   │   │   ├── settings.ts      # inc/settings.php generator
│   │   │   └── meta.ts          # inc/meta.php generator
│   │   └── manifest/
│   │       └── manifest.ts      # manifest.json emitter
│   └── utils/
│       ├── formatting.ts        # String helpers (snake_case, kebab-case)
│       └── provenance.ts        # SHA-256 and header banner formatting
└── tests/
    ├── normalizer.test.ts
    ├── validators.test.ts
    ├── php-renderer.test.ts
    ├── deterministic.test.ts
    └── fixtures/
        └── golden-sitespec.yaml
```

**Structure Decision**: A dedicated package `packages/wordpress-adapter` following monorepo workspace patterns, structured into `normalizer` (SiteSpec -> WP-IR), `validators`, and `renderers` (WP-IR -> PHP/JSON).

## Complexity Tracking

> No constitutional violations. No unjustified complexity.
