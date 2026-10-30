# Implementation Plan: WPGraphQL Adapter v1

**Branch**: `wpgraphql-adapter-v1` | **Date**: 2026-10-30 | **Spec**: [specs/006-wpgraphql-adapter-v1/spec.md](spec.md)

**Input**: Feature specification from `/specs/006-wpgraphql-adapter-v1/spec.md` with abstract GraphQL intermediate representation (`GraphQL-IR`).

## Summary

Implement `WPGraphQL Adapter v1` (`packages/wpgraphql-adapter`), exposing SiteSpec content models, taxonomies, ACF fields, relationships, and global settings to WPGraphQL. The adapter functions as a pure, deterministic compiler that translates canonical SiteSpec definitions (and companion WordPress/ACF manifests) into an abstract **GraphQL Exposure Intermediate Representation (`GraphQL-IR`)**, and renders them into WordPress/WPGraphQL registration code (`wpgraphql-schema.php`) and a machine-readable `manifest.json`.

### Pipeline Boundary & Scope Framing

The architectural pipeline milestone for this phase is strictly:
```text
SiteSpec
   ↓
WordPress (CPTs & Taxonomies)
   ↓
ACF (Field Groups & Fields)
   ↓
WPGraphQL (Schema Exposure Layer)
```

**Explicit Distinction**:
- **Platform Concern (In Scope)**: Exposing generated content structures to the GraphQL schema registry (`show_in_graphql`, type definitions, field exposures, relationship connections, and settings query types).
- **Application Concern (Out of Scope)**: Generating client queries (`.graphql` queries, Apollo client setup, Astro data-fetching). That belongs to downstream consumption phases (e.g. End-to-End Build & Deployment Pipeline).

In strict adherence to the SiteSpec Constitution and planning guidance:
- SiteSpec remains the canonical single source of truth; GraphQL is strictly an implementation exposure layer.
- The adapter consumes existing structures and does not independently infer content definitions.
- No frontend queries, Apollo clients, or Astro data-fetching utilities are generated in this phase.
- All schema exposure mappings are 100% deterministic and drift-free.

## Technical Context

**Language/Version**: TypeScript 5.5+ (Node.js >= 20.0.0, ESM)  
**Primary Dependencies**: `@sitespec/core` (workspace dependency), `zod` (runtime schema validation)  
**Storage**: File-system based artifact emission (`RenderedFile[]` in memory + disk emission)  
**Testing**: `vitest` (unit tests, validation checks, golden snapshot tests)  
**Target Platform**: Node.js execution environment; output runs on WordPress Core 6.x + WPGraphQL 1.14+  
**Project Type**: Workspace compiler / adapter package (`packages/wpgraphql-adapter`)  
**Performance Goals**: < 100ms compilation time for standard 50-entity brochure specifications  
**Constraints**: Zero PHP runtime or database dependencies during compilation; 100% deterministic output; zero query generation  
**Scale/Scope**: Up to 100 entities, 50 taxonomies, hundreds of fields, multi-level relationships, and complex global settings  

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

| Principle | Check | Status | Notes |
|-----------|-------|:------:|-------|
| **I. The Specification Is The Product** | Generated GraphQL schema rules derive purely from SiteSpec; no GraphQL state acts as source of truth. | **PASS** | Adapter is a pure one-way compiler. |
| **II. Specification First** | GraphQL exposure schema defined before implementation. | **PASS** | Formal `GraphQL-IR` defined in `data-model.md`. |
| **III. Single Source Of Truth** | WPGraphQL schema cannot be modified outside SiteSpec; regeneration replaces files idempotently. | **PASS** | All generated files feature anti-tampering warnings. |
| **IV. Framework-Agnostic Design** | Core SiteSpec remains framework-agnostic. | **PASS** | Core schema unchanged; mapping is isolated inside `packages/wpgraphql-adapter`. |
| **V. CMS-Agnostic Design** | Abstract content models remain decoupled from WPGraphQL specifics. | **PASS** | SiteSpec does not contain WPGraphQL query strings or Relay connection shapes. |
| **VI. Deterministic Generation Over AI** | Output is produced by pure TypeScript compilers, zero AI completion calls. | **PASS** | 100% deterministic AST/IR generation. |
| **VIII. Replaceable Adapters** | WPGraphQL is an interchangeable adapter behind clean interfaces. | **PASS** | `GraphQL-IR` can target other GraphQL engines (Directus, Contentful) in future without altering SiteSpec. |
| **X. Regenerable Websites** | Identical inputs produce byte-for-byte identical output. | **PASS** | Verified via golden snapshot testing. |
| **XI. Separation Of Concerns** | Clear boundary between SiteSpec, intermediate `GraphQL-IR`, and output PHP/JSON. | **PASS** | Two-stage compilation strictly enforced. |
| **Non-Negotiable Constraints** | No direct AI code gen, no query generation, no WPGraphQL leakage into spec. | **PASS** | Scope strictly bounded to schema exposure. |

## Project Structure

### Documentation (this feature)

```text
specs/006-wpgraphql-adapter-v1/
├── plan.md              # This implementation plan
├── research.md          # Architectural decisions & research findings
├── data-model.md        # Intermediate GraphQL Model Definition (GraphQL-IR)
├── quickstart.md        # Runnable verification and usage guide
├── contracts/
│   └── public-api.md    # Public TypeScript API contracts
└── checklists/
    └── requirements.md  # Quality validation checklist
```

### Source Code (repository root)

```text
packages/wpgraphql-adapter/
├── package.json
├── tsconfig.json
├── src/
│   ├── index.ts                 # Public API exports
│   ├── types/
│   │   ├── ir.ts                # GraphQL-IR interfaces (GraphQLSchemaModel, etc.)
│   │   ├── options.ts           # Adapter configuration & options types
│   │   └── bundle.ts            # WPGraphQLArtifactBundle & file types
│   ├── normalizer/
│   │   ├── index.ts             # Orchestrates SiteSpec -> GraphQL-IR transformation
│   │   ├── entities.ts          # CPT exposure normalizer (single/plural names, queries)
│   │   ├── taxonomies.ts        # Taxonomy exposure normalizer
│   │   ├── fields.ts            # ACF field group & scalar/compound type normalizer
│   │   ├── relationships.ts     # 1:1, 1:N, M:N relationship exposure normalizer
│   │   └── settings.ts          # Global settings & business data normalizer
│   ├── validators/
│   │   ├── index.ts             # Pre-flight constraint checker
│   │   ├── reserved-words.ts    # GraphQL & WPGraphQL reserved keywords dictionary
│   │   └── naming-rules.ts      # PascalCase / camelCase and collision validators
│   ├── renderers/
│   │   ├── index.ts             # Renders GraphQL-IR to file bundle
│   │   ├── php/
│   │   │   ├── schema-hooks.ts  # Generates inc/wpgraphql-schema.php (registration hooks)
│   │   │   ├── post-types.ts    # CPT show_in_graphql registration args
│   │   │   ├── taxonomies.ts    # Taxonomy show_in_graphql registration args
│   │   │   ├── relationships.ts # Field resolvers / connections for relationships
│   │   │   └── settings.ts      # Root query settings type & resolver
│   │   └── manifest/
│   │       └── manifest.ts      # manifest.json emitter
│   └── utils/
│       ├── naming.ts            # PascalCase, camelCase, pluralization helpers
│       └── provenance.ts        # SHA-256 and header banner formatting
└── tests/
    ├── normalizer.test.ts
    ├── validators.test.ts
    ├── php-renderer.test.ts
    ├── deterministic.test.ts
    └── fixtures/
        └── golden-sitespec.json
```

**Structure Decision**: A dedicated package `packages/wpgraphql-adapter` following monorepo workspace patterns, structured into `types`, `normalizer` (SiteSpec -> GraphQL-IR), `validators`, and `renderers` (GraphQL-IR -> PHP/JSON).
