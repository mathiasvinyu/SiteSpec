# Research: SiteSpec Validation Engine v1

## Overview

This research document analyzes the architecture, execution pipeline, diagnostics format, and integration model for the **SiteSpec Validation Engine v1** to satisfy the requirements in `specs/002-validation-engine/spec.md` and adhere to the project constitution.

---

## Key Decisions

### Decision 1: Validation Engine Pipeline & Architecture
- **Decision**: Retain and formalize a 3-stage validation pipeline:
  1. **Stage 1 (Syntactic & Schema)**: Structural validation using Zod schemas, verifying mandatory root blocks (`site`, `design_tokens`, `information_architecture`, `content_model`), types, enums, version headers, and parsing.
  2. **Stage 2 (Referential Integrity)**: Graph-based cross-reference verification (component definitions referenced in page blocks, entity definitions referenced in page collections, taxonomy definitions referenced in entity fields, internal navigation slug resolution, parent-child page hierarchies).
  3. **Stage 3 (Domain Consistency & Semantics)**: Business invariant verification (cycle detection in page hierarchies, slug format and uniqueness, WCAG AA contrast ratio evaluation, and optional canonical content hash integrity verification).
- **Rationale**: A staged pipeline provides clean separation of concerns. Stage 1 ensures the document is well-typed so Stage 2 and Stage 3 can operate with type safety without runtime type crashes.
- **Alternatives Considered**:
  - Single monolithic Zod schema with `superRefine`: Becomes unwieldy, makes stage attribution difficult, and obscures diagnostics ordering.
  - JSON Schema-only validation (e.g. Ajv): Fast for basic syntax, but cannot perform cross-entity graph cycle detection or contrast ratio mathematics cleanly.

### Decision 2: Diagnostics & Error Reporting Format
- **Decision**: Standardize diagnostic records with:
  - `code`: Structured string code (`VAL-SYN-001`, `VAL-REF-001`, `VAL-CON-001`, etc.)
  - `stage`: `VAL-SYN` | `VAL-REF` | `VAL-CON`
  - `severity`: `error` | `warning` | `info`
  - `path`: JSON Pointer / dotted document path (`pages[0].blocks[1].component`)
  - `message`: Human-readable explanation
  - `suggestion`: Optional actionable remedy
- **Rationale**: Actionable, structured diagnostics allow both developers in terminal CLI and automated CI or AI Planning systems to understand precisely what broke and how to fix it.
- **Alternatives Considered**:
  - Raw Zod errors: Exposes library-specific syntax (`invalid_type`, `received: undefined`) without contextual domain guidance or suggested remedies.

### Decision 3: Framework & Adapter Independence
- **Decision**: Ensure `@sitespec/core` validator package has **zero** dependencies or runtime coupling with Astro, WordPress, ACF, WPGraphQL, or cloud deployment adapters.
- **Rationale**: Direct adherence to Constitution Principle IV (*Framework-Agnostic Design*) and Principle V (*CMS-Agnostic Design*). Downstream adapters depend on `@sitespec/core`, never the reverse.

### Decision 4: CLI and Programmatic Interfaces
- **Decision**: Provide both a lightweight programmatic API `validateSiteSpec(input, options)` and a robust CLI command `sitespec validate <file> [--verify-hash] [--strict-warnings] [--json]`.
- **Rationale**: Enables human developer verification in terminal and seamless programmatic gatekeeping before any generator runs.
- **Alternatives Considered**:
  - Separate CLI package: Unnecessary complexity for Phase 1; keeping CLI alongside validator in `@sitespec/core` (or mono-package) keeps DX lightweight and immediate.

### Decision 5: Package Structure Strategy
- **Decision**: Solidify and refine `@sitespec/core` (and prepare for future multi-package decomposition if/when generators emerge in Phase 2) with clean export boundaries for types, schemas, canonical hashing, and validation stages.
- **Rationale**: The repository currently operates smoothly as `@sitespec/core` with modular subdirectories (`src/validator`, `src/schema`, `src/canonical`, `src/governance`, `src/cli`). Maintaining this clean internal layering allows downstream Phase 2 (`packages/astro-generator`) to consume `@sitespec/core` as a direct dependency.

