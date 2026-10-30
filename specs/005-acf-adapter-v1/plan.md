# Implementation Plan: ACF Adapter v1

**Branch**: `acf-adapter-v1` | **Date**: 2026-10-29 | **Spec**: [specs/005-acf-adapter-v1/spec.md](spec.md)

**Input**: Feature specification from `/specs/005-acf-adapter-v1/spec.md` with canonical content modeling and intermediate representation pipeline.

## Summary

Implement `ACF Adapter v1` (`packages/acf-adapter`), transforming validated SiteSpec entity schemas into deterministic Advanced Custom Fields (ACF) Field Groups and field definitions. Following the constitutional doctrine **"The Specification Is The Product"** and **"ACF is an implementation adapter"**, the adapter avoids tight coupling between SiteSpec and ACF by introducing an intermediate canonical content model (**`ACF-IR`**). The compiler normalizes SiteSpec entities, maps 15 core field types, evaluates validation constraints, structures repeaters and groups (max depth 2), handles entity relationships, and deterministically renders ACF JSON sync files and PHP registration code.

## Technical Context

**Language/Version**: TypeScript 5.5+ (Node.js >= 20.0.0, ESM)  
**Primary Dependencies**: `@sitespec/core` (workspace dependency), `@sitespec/validator` (validation engine), `zod` (runtime schema validation)  
**Storage**: File-system based artifact emission (ACF JSON files in `acf-json/` and PHP files in `includes/`)  
**Testing**: `vitest` (unit tests, validation checks, golden snapshot tests)  
**Target Platform**: Node.js execution environment; output runs on WordPress 6.0+ with ACF Pro 6+ / ACF Core  
**Project Type**: Workspace compiler / adapter package (`packages/acf-adapter`)  
**Performance Goals**: < 100ms compilation time for 50-entity schemas with complex compound fields  
**Constraints**: 100% deterministic output; zero CMS runtime dependency during compilation; no WPGraphQL leakage in SiteSpec  
**Scale/Scope**: Up to 15 core field types, 50 entities, 2-level nested repeaters/groups, one-to-one/many-to-many relationships  

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

| Principle | Check | Status | Notes |
|-----------|-------|:------:|-------|
| **I. The Specification Is The Product** | Generated ACF field groups derive purely from SiteSpec; no CMS state acts as source of truth. | **PASS** | Adapter is a pure one-way compiler. |
| **II. Specification First** | Canonical content model defined before implementation. | **PASS** | Formal `ACF-IR` intermediate model defined in `data-model.md`. |
| **III. Single Source Of Truth** | WordPress admin edits are not authoritative; regeneration replaces files idempotently. | **PASS** | All generated files feature anti-tampering warnings. |
| **IV. Framework-Agnostic Design** | Core SiteSpec remains framework-agnostic. | **PASS** | Core schema unchanged; mapping is isolated inside `packages/acf-adapter`. |
| **V. CMS-Agnostic Design** | Abstract content models remain decoupled from ACF internals. | **PASS** | Intermediate canonical model separates SiteSpec from ACF syntax. |
| **VI. Deterministic Generation Over AI** | Output is produced by pure TypeScript compilers, zero AI completion calls. | **PASS** | 100% deterministic AST/IR generation. |
| **VIII. Replaceable Adapters** | ACF is an interchangeable adapter behind clean interfaces. | **PASS** | Canonical model can be re-targeted to MetaBox, Carbon Fields, or SCF. |
| **X. Regenerable Websites** | Identical inputs produce byte-for-byte identical output. | **PASS** | Verified via golden snapshot testing. |
| **XI. Separation Of Concerns** | Clear boundary between SiteSpec AST, intermediate IR, and output ACF JSON/PHP. | **PASS** | Two-stage compilation strictly enforced. |
| **Non-Negotiable Constraints** | No direct AI code gen, no tight coupling, no WPGraphQL leakage, no source inversion. | **PASS** | All non-negotiable constraints observed. |

## Project Structure

### Documentation (this feature)

```text
specs/005-acf-adapter-v1/
├── plan.md              # This implementation plan
├── research.md          # Architectural decisions & research findings
├── data-model.md        # Intermediate Content Model Definition (ACF-IR)
├── quickstart.md        # Runnable verification and usage guide
├── contracts/
│   └── public-api.md    # Public TypeScript API contracts
└── checklists/
    └── requirements.md  # Quality validation checklist
```

### Source Code (repository root)

```text
packages/acf-adapter/
├── package.json
├── tsconfig.json
├── src/
│   ├── index.ts                     # Public API exports
│   ├── types/
│   │   ├── canonical.ts             # Intermediate Content Model (ACF-IR)
│   │   └── acf.ts                   # Native ACF JSON/PHP target schemas
│   ├── normalizer/
│   │   ├── index.ts                 # SiteSpec -> CanonicalContentModel
│   │   ├── entities.ts              # Entity resolution & group mapping
│   │   ├── fields.ts                # 15 field type mappings
│   │   ├── validations.ts           # Validation constraint transformations
│   │   └── relationships.ts         # Relationship cardinality mapping
│   ├── compiler/
│   │   ├── index.ts                 # CanonicalContentModel -> ACF Definitions
│   │   ├── naming.ts                # Deterministic key/name & collision resolver
│   │   └── location.ts              # ACF location rule generation
│   ├── renderers/
│   │   ├── index.ts                 # Renderer dispatcher
│   │   ├── json.ts                  # ACF JSON emitter (sync files)
│   │   └── php.ts                   # acf_add_local_field_group PHP code generator
│   └── pipeline.ts                  # End-to-end generateACF pipeline orchestration
└── tests/
    ├── unit/
    │   ├── field-mapping.test.ts
    │   ├── validation-rules.test.ts
    │   ├── relationships.test.ts
    │   └── repeaters-groups.test.ts
    ├── golden/
    │   └── acf-generation.golden.test.ts
    └── fixtures/
        └── sample-specs.ts
```

## Workstream Breakdown & Milestones

### Workstream 1: Adapter Foundation & Skeleton (Milestone M1)
- Initialize `packages/acf-adapter` with TypeScript, `package.json`, and `tsconfig.json`.
- Export core types and `generateACF` entrypoint stub.
- Configure build scripts and Vitest test harness.

### Workstream 2: Canonical Content Model & Normalizer (Milestone M2)
- Implement `CanonicalContentModel` interfaces (`ACF-IR`).
- Implement `normalizeToContentModel`: transform SiteSpec entities and fields into intermediate IR.
- Implement naming sanitization and deterministic hashing/prefixing.

### Workstream 3: Field Mapping & Validation Engine (Milestone M3)
- Map 15 core field types (`text`, `textarea`, `richText`, `number`, `boolean`, `select`, `image`, `gallery`, `file`, `date`, `url`, `email`, `relationship`, `repeater`, `group`).
- Map validation constraints (`required`, `minLength`, `maxLength`, `min`, `max`, `options`).

### Workstream 4: Relationships & Compound Structures (Milestone M4)
- Map one-to-one, one-to-many, and many-to-many relationships to ACF post type filters and selection limits.
- Implement `group` and `repeater` sub-field recursion with max nesting depth 2.

### Workstream 5: Renderers & ACF JSON Output (Milestone M5)
- Implement `renderAcfJson`: generate individual `group_<key>.json` files ready for WordPress ACF auto-sync.
- Implement `renderAcfPhp`: generate `acf_add_local_field_group` PHP registration arrays.
- Inject provenance anti-tampering warnings.

### Workstream 6: Golden Snapshot Tests & Verification (Milestone M6)
- Unit tests for all 15 field types and constraints.
- Golden tests for diverse industry specifications (Consulting/Agency, Medical/Veterinary, Professional Services).
- Byte-for-byte idempotency verification tests.
