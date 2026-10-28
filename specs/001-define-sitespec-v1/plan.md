# Implementation Plan: Define SiteSpec v1 (`001-define-sitespec-v1`)

**Branch**: `001-define-sitespec-v1` | **Date**: 2026-10-28 | **Spec**: [spec.md](./spec.md)

**Input**: Feature specification from `/specs/001-define-sitespec-v1/spec.md`

## Summary

Implement **SiteSpec v1 (`1.0.0`)**—the canonical, framework-agnostic, CMS-agnostic website specification model, JSON Schema (`sitespec.schema.json`), canonical YAML/JSON serializer, deterministic SHA-256 content hasher, three-stage validation pipeline (`VAL-SYN`, `VAL-REF`, `VAL-CON`) with two-tier diagnostic severity (`error` and `warning`), WCAG 2.1 contrast calculator, adapter capability pre-flight verifier, and forward-compatible schema migration contract.

## Technical Context

**Language/Version**: TypeScript 5.x on Node.js `>= 20.x` (ES2022 module target)

**Primary Dependencies**:
- `zod` (programmatic schema definition & strict Stage 1 structural validation)
- `zod-to-json-schema` (deterministic JSON Schema Draft 2020-12 generation)
- `yaml` (YAML 1.2 Core Schema parsing and deterministic line-diffable serialization)
- `node:crypto` (built-in SHA-256 canonical content hashing)

**Storage**: Version-controlled UTF-8 `.sitespec.yaml` and `.sitespec.json` files (zero database dependency in the specification layer)

**Testing**: `vitest` (unit, contract, golden snapshot, and negative validation fixture suites)

**Target Platform**: Cross-platform Node.js / ESM library and CLI (`sitespec`), embeddable in the Next.js platform studio and CI pipelines with zero outer-layer dependencies

**Project Type**: Core specification library, schema compiler, and CLI validator

**Performance Goals**: `< 50ms` p95 full three-stage validation (`VAL-SYN` + `VAL-REF` + `VAL-CON`) and content hashing per multi-page SiteSpec v1 document; full test suite execution in `< 3 seconds` (`Constitution Section 9.2`)

**Constraints**:
- Zero imports or runtime dependencies on Astro, WordPress, ACF, WPGraphQL, Cloudflare, Next.js UI, or LLM SDKs (`Constitution Section 4.2: Unidirectional Dependency Rule`)
- Offline-capable deterministic execution with zero network calls (`Constitution Section 7.1 & 9.2`)

**Scale/Scope**: 14 core domain entities, 9 mandatory + 4 optional root sections, 18 canonical field types, 20 component type schemas across 6 categories, and 16 deterministic validation rules across 3 stages (`VAL-SYN-001..005`, `VAL-REF-001..004`, `VAL-CON-001..007`)

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-checked after Phase 1 design.*

| Constitutional Principle / Section | Gate Status | Verification Evidence |
|------------------------------------|-------------|-----------------------|
| **I. The Specification Is The Product** | ✅ PASS | All website identity, IA, content models, component contracts, design tokens, and delivery profiles are defined inside `SiteSpecV1`. |
| **II. Specification First** | ✅ PASS | Formal JSON Schema (`contracts/sitespec.schema.json`) and data model (`data-model.md`) precede any generator implementation. |
| **III. Single Source Of Truth** | ✅ PASS | `metadata.contentHash` and `VAL-SYN-005` guarantee the specification is self-contained and immutable once approved. |
| **IV. Framework-Agnostic Design** | ✅ PASS | Zero Astro/Next.js/SvelteKit/11ty constructs in schema; `VAL-SYN-005` rejects framework directives and keys (`astro_*`, `client:load`, `use client`). |
| **V. CMS-Agnostic Design** | ✅ PASS | Abstract `contentTypes`, 18 canonical `fields` (with composite nesting depth = 1), `taxonomies`, and `relationships` map cleanly to WordPress+ACF, Contentful, Sanity, Directus, and Strapi. |
| **VI. Deterministic Generation Over AI Code Gen** | ✅ PASS | Validator, canonicalizer, hasher, and capability pre-flight are 100% deterministic pure functions. |
| **VII. Human Review Before Generation** | ✅ PASS | Lifecycle state machine (`draft → in_review → approved`) requires explicit `metadata.approval` sign-off and zero `error` diagnostics before `readyForGeneration === true`. |
| **VIII. Replaceable Adapters** | ✅ PASS | `checkAdapterCompatibility` verifies capability manifests across `frontend`, `cms`, `dataLayer`, and `deployment` roles without coupling the spec to any adapter. |
| **IX. Versionable Specifications** | ✅ PASS | Canonical key-sorted YAML/JSON serialization, `specVersion` SemVer, and `sha256` content hashing. |
| **X. Regenerable Websites** | ✅ PASS | `seedEntries`, `taxonomies.terms`, closed component `props`, and declarative `dataBindings` provide complete state for deterministic rebuilds. |
| **XI. Separation Of Concerns & Unidirectional Deps** | ✅ PASS | Package has zero dependencies on outer layers (`Astro`, `WordPress`, `ACF`, `WPGraphQL`, `Cloudflare`, `Next.js`, `LLM SDKs`). |
| **XII–XV. Vendor Independence, Open Arch, Explicit Specs** | ✅ PASS | Open JSON Schema Draft 2020-12 contract, explicit `emptyState` and `onDelete` rules, no hidden heuristics. |
| **Section 11: Non-Negotiable Constraints (1–10)** | ✅ PASS | Zero violations. Mechanically enforced by `VAL-SYN-005` and package dependency audit. |

*Post-Phase 1 Re-Evaluation*: All gates continue to pass with zero violations after generating `research.md`, `data-model.md`, `contracts/sitespec.schema.json`, `contracts/validator-and-adapter-api.md`, and `quickstart.md`.

## Project Structure

### Documentation (this feature)

```text
specs/001-define-sitespec-v1/
├── plan.md                                  # Implementation plan (/speckit-plan output)
├── research.md                              # Phase 0 architecture & technical decisions
├── data-model.md                            # Phase 1 entity, field, and component contracts
├── quickstart.md                            # Phase 1 end-to-end validation scenarios
├── contracts/
│   ├── sitespec.schema.json                 # Formal JSON Schema Draft 2020-12 contract
│   └── validator-and-adapter-api.md         # Public TypeScript library & CLI contracts
└── tasks.md                                 # Phase 2 output (/speckit-tasks command)
```

### Source Code (repository root)

```text
schemas/
└── v1/
    └── sitespec.schema.json                 # Exported canonical JSON Schema Draft 2020-12

examples/
└── veridian-peak-advisory.sitespec.yaml     # Canonical reference business website blueprint

src/
├── index.ts                                 # Public library exports
├── types/
│   └── sitespec.ts                          # Canonical TypeScript interfaces & enums
├── schema/
│   ├── index.ts                             # Root SiteSpecV1 Zod schema & JSON Schema exporter
│   ├── primitives.ts                        # KebabId, CamelId, SemVer, BCP47, Extensions
│   ├── metadata.ts                          # Metadata & lifecycle status schema
│   ├── site-business.ts                     # Site & Business schemas
│   ├── design-system.ts                     # W3C-aligned DesignSystem token schemas
│   ├── content-model.ts                     # ContentTypes, 18 Field types, Taxonomies, Relationships
│   ├── components.ts                        # Strict per-component contract registry (props & dataBindings)
│   └── pages-navigation.ts                  # PageTemplates, Pages, Navigation, Forms, Assets, Deployment
├── canonical/
│   ├── serializer.ts                        # Deterministic YAML/JSON parser & canonical formatter
│   └── hash.ts                              # RFC 8785 canonical JSON & SHA-256 contentHash calculator
├── validator/
│   ├── index.ts                             # Three-stage validateSiteSpec orchestrator
│   ├── stage1-syntactic.ts                  # VAL-SYN-001..005 (schema, component contracts, leakage, Markdown)
│   ├── stage2-referential.ts                # VAL-REF-001..004 (uniqueness, cross-refs, fieldMapping, DFS cycles)
│   ├── stage3-consistency.ts                # VAL-CON-001..007 (routes, locales, WCAG contrast, seedEntries, warnings)
│   └── wcag-contrast.ts                     # sRGB / OKLCH relative luminance & WCAG contrast calculator
├── governance/
│   ├── capabilities.ts                      # Adapter Capability Pre-Flight checker (checkAdapterCompatibility)
│   └── migration.ts                         # Forward-compatible schema migrator (migrateSpec)
└── cli/
    └── sitespec.ts                          # CLI entrypoint (validate, hash, check-compat, export-schema)

tests/
├── unit/
│   ├── canonical-hash.test.ts               # YAML/JSON hash equivalence & canonical formatting tests
│   ├── wcag-contrast.test.ts                # Mathematical contrast verification tests
│   └── migration.test.ts                    # Forward migration & extension preservation tests
├── contract/
│   ├── schema-export.test.ts                # Verifies generated JSON Schema matches contracts/sitespec.schema.json
│   └── adapter-capabilities.test.ts         # Multi-stack pre-flight verification (Astro/WP vs Next.js/Sanity)
└── integration/
    ├── veridian-peak.test.ts                # Golden blueprint end-to-end validation test
    └── validation-rules.test.ts             # Comprehensive positive/negative tests for VAL-SYN, VAL-REF, VAL-CON
```

**Structure Decision**: Single standalone TypeScript package at the repository root (`src/`, `schemas/`, `examples/`, `tests/`) representing Layer 2 (`Canonical Specification Model & Validator`) of the Five-Layer Architecture (`Constitution Section 4.1`). This guarantees strict dependency isolation (`Constitution Section 4.2`) while allowing direct consumption by future IR normalizers, generators, and the Next.js studio.

## Complexity Tracking

No Constitution Check violations exist; no complexity exemptions required.
