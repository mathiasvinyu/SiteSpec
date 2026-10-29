# Implementation Plan: SiteSpec Validation Engine v1

**Branch**: `phase-one` | **Date**: 2026-10-28 | **Spec**: [spec.md](spec.md)

**Input**: Feature specification from `specs/002-validation-engine/spec.md`

## Summary

The SiteSpec Validation Engine v1 is the primary gatekeeper of the platform ecosystem. It enforces that every SiteSpec document is structurally, referentially, and semantically sound before entering downstream generation pipelines (Astro, WordPress, ACF, WPGraphQL). Validation runs through a 3-stage pipeline (Syntactic/Schema, Referential Integrity, and Domain Consistency/Semantics), delivering deterministic pass/fail certification, actionable structured diagnostics, and both CLI and programmatic APIs with zero framework dependencies.

## Technical Context

**Language/Version**: TypeScript 5.5+, Node.js >= 20.0.0 (ESM)

**Primary Dependencies**: `zod` (^3.23.8) for structural schemas, `yaml` (^2.6.0) for deterministic parsing, `zod-to-json-schema` (^3.23.5) for schema export

**Storage**: In-memory specification graph processing, stateless execution (filesystem only for input reads)

**Testing**: `vitest` (^2.1.0) with unit, contract, and integration test suites

**Target Platform**: Node.js CLI & module runtime across macOS, Linux, and Windows

**Project Type**: Core validator library and CLI tool (`@sitespec/core`)

**Performance Goals**: Sub-100ms multi-stage validation for standard specifications (< 50 pages, < 20 entities)

**Constraints**: Zero runtime network access; zero coupling with generator frameworks (Astro/WP/ACF); 100% deterministic outputs

**Scale/Scope**: Validates all canonical v1 schemas, references, slug uniqueness, cycle detection, and WCAG AA contrast rules

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

| Principle | Check | Evaluation / Status |
|---|---|---|
| **I. The Specification Is The Product** | Validates the canonical spec as the sole product source of truth | **PASS**: Validator guarantees spec integrity before any downstream generation is attempted |
| **II. Specification First** | Formal validation rules are defined at the specification layer | **PASS**: Schema and rule definitions gate all generation |
| **III. Single Source Of Truth** | Spec is authoritative; validator checks internal consistency | **PASS**: No secondary code state is consulted |
| **IV. Framework-Agnostic Design** | No framework code imported in validator | **PASS**: Zero Astro/Next.js imports |
| **V. CMS-Agnostic Design** | No CMS code imported in validator | **PASS**: Zero WordPress/ACF/GraphQL imports |
| **VI. Deterministic Generation** | Deterministic outputs for identical inputs | **PASS**: Same spec yields exact same validation result |
| **VII. Human Review Before Generation** | Approval metadata and diagnostics visible to humans | **PASS**: CLI prints clear errors/warnings with paths and suggestions |

## Project Structure

### Documentation (this feature)

```text
specs/002-validation-engine/
├── spec.md                  # Feature Specification
├── plan.md                  # This implementation plan
├── research.md              # Architectural decisions and research
├── data-model.md            # Data models and diagnostic taxonomies
├── quickstart.md            # Quickstart verification guide
├── contracts/
│   └── validator-contract.md # API and CLI interface contracts
└── checklists/
    └── requirements.md      # Specification quality checklist
```

### Source Code Layout

```text
src/
├── canonical/               # Serializer and canonical SHA-256 hash
│   ├── hash.ts
│   └── serializer.ts
├── cli/                     # CLI entrypoint (sitespec validate, etc.)
│   └── sitespec.ts
├── governance/              # Versioning & capability checking
│   ├── capabilities.ts
│   └── migration.ts
├── schema/                  # Zod schema definitions
│   ├── components.ts
│   ├── content-model.ts
│   ├── design-system.ts
│   ├── index.ts
│   ├── metadata.ts
│   ├── pages-navigation.ts
│   ├── primitives.ts
│   └── site-business.ts
├── types/                   # TypeScript interfaces & types
│   └── sitespec.ts
├── validator/               # Validation engine implementation
│   ├── index.ts             # Orchestrator (validateSiteSpec)
│   ├── stage1-syntactic.ts   # Stage 1: Syntactic & Schema (VAL-SYN)
│   ├── stage2-referential.ts # Stage 2: Referential Integrity (VAL-REF)
│   ├── stage3-consistency.ts # Stage 3: Consistency & Domain Semantics (VAL-CON)
│   └── wcag-contrast.ts     # WCAG AA contrast ratio evaluator
└── index.ts                 # Main package exports

tests/
├── contract/                # Contract & schema export tests
├── fixtures/                # Valid & invalid specification fixtures
├── integration/             # End-to-end validation rule tests
└── unit/                    # Unit tests for hashing, contrast, stages
```

---

## Milestones & Implementation Phases

### Milestone 1: Schema & Structural Gatekeeping (Stage 1)
- Validate all mandatory root sections, scalar types, enums, semver formats, and block structures.
- Capture all parsing and schema errors with exact JSON-pointer paths and diagnostic codes (`VAL-SYN-*`).

### Milestone 2: Referential Integrity Engine (Stage 2)
- Traverse page blocks to verify component registry references.
- Verify entity references in collections and taxonomy bindings in entity fields.
- Validate internal navigation menu slugs and parent page hierarchy chains.

### Milestone 3: Consistency & Domain Semantics (Stage 3)
- Detect circular parent-child hierarchies in sitemaps.
- Enforce identifier and slug uniqueness across distinct namespaces.
- Validate slug formatting (canonical kebab-case).
- Check color palette contrast ratios for WCAG AA compliance.
- Support canonical content hash verification.

### Milestone 4: Developer Experience & Packaging
- Expose typed `validateSiteSpec` programmatic API.
- Refine CLI `sitespec validate` with `--verify-hash`, `--strict-warnings`, and `--json`.
- Comprehensive test coverage with unit, contract, and integration tests against golden fixtures.

## Testing Strategy

- **Unit Tests**:
  - `wcag-contrast.test.ts`: Contrast math, invalid hex handling, AA pass/fail threshold tests.
  - `canonical-hash.test.ts`: Deterministic hashing and hash verification.
  - `migration.test.ts`: Version verification and migration paths.
- **Integration Tests**:
  - `validation-rules.test.ts`: Multi-scenario tests verifying rejection of broken references, missing fields, duplicate slugs, and cyclic dependencies.
  - `veridian-peak.test.ts`: Full end-to-end validation of reference enterprise specification.
- **Contract Tests**:
  - `schema-export.test.ts`: Verify JSON Schema draft 2020-12 generation matches Zod definitions.
  - `adapter-capabilities.test.ts`: Verify adapter capability checking against valid specifications.

## Risks & Mitigations

1. **Risk: Schema rigidity preventing future extensions**
   - *Mitigation*: SiteSpec schemas use versioned namespaces (`sitespec_version: "1.0.0"`) and version compatibility ranges.
2. **Risk: Slow graph traversal on massive specifications**
   - *Mitigation*: Index entities, taxonomies, components, and pages into lookup Maps in Stage 2/3 instead of linear `Array.find` scans.
3. **Risk: Coupling to downstream generator requirements**
   - *Mitigation*: Strict architectural firewall; validator validates only specification domain semantics, never generator-specific templates.
