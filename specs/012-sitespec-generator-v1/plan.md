# Implementation Plan: SiteSpec Generator v1

**Branch**: `sitespec-generator-v1` | **Date**: 2026-10-31 | **Spec**: [specs/012-sitespec-generator-v1/spec.md](./spec.md)

**Input**: Feature specification from `specs/012-sitespec-generator-v1/spec.md`

## Summary

Design and implement **SiteSpec Generator v1** across two dedicated packages: `packages/sitespec-assembly` (pure functional blueprint aggregation, cross-blueprint consistency validation, deterministic mapping, and canonical JSON serialization) and `packages/sitespec-generator` (service layer, CLI interface, blueprint bundle file I/O, lifecycle status management, and approval workflow). The generator deterministically transforms four approved upstream planning blueprints (`Business Profile`, `Architecture Blueprint`, `Content Model Blueprint`, and `Design System Blueprint`) into a complete, canonical, and fully validated `SiteSpec v1` document ready for consumption by downstream target compilers (Astro, WordPress, ACF, WPGraphQL).

## Technical Context

**Language/Version**: TypeScript 5.5+, Node.js >= 20.0.0  
**Primary Dependencies**: `zod` (^3.23.8) for schema verification, `@sitespec/core` for canonical SiteSpec types, `@sitespec/validation` for official downstream validation, `commander` for CLI interface  
**Storage**: File system repository for blueprint ingestion and JSON/YAML snapshot export; in-memory pure AST during synthesis  
**Testing**: `vitest` (^2.1.0) with comprehensive fixture suites for unit mappings, cross-blueprint referential diagnostics, deterministic hash checks, and multi-industry scenario golden snapshots  
**Target Platform**: Node.js runtime / Next.js platform server action context / CLI  
**Project Type**: Monorepo workspace packages (`packages/sitespec-assembly` and `packages/sitespec-generator`)  
**Performance Goals**: Cross-blueprint validation and synthesis of a 20-page website blueprint bundle in < 250ms (well under the 1.5s requirement)  
**Constraints**: 100% deterministic assembly; zero new planning heuristics or creative AI guessing during synthesis; human approval required before downstream compilation; zero tight coupling to Astro or WordPress  
**Scale/Scope**: Supports multi-page architectures (hierarchical pages, dynamic archives, entity detail templates), complex content models (relations, taxonomies, field validations), design token palettes, and full provenance auditing  

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

- **Principle I (The Specification Is The Product)**: PASSED. SiteSpec Generator unifies all upstream planning into the canonical `SiteSpec v1`. Downstream generators consume only this approved specification.
- **Principle II (Specification First)**: PASSED. All schemas, contracts, and data models are defined prior to implementation.
- **Principle III (Single Source Of Truth)**: PASSED. The resulting SiteSpec is the sole source of truth; no partial blueprints or downstream codebases supersede it.
- **Principle IV (Framework-Agnostic Design)**: PASSED. Generator outputs framework-agnostic component contracts, layouts, and design tokens without referencing Astro, React, or Next.js.
- **Principle V (CMS-Agnostic Design)**: PASSED. Mapped content models remain abstract (entities, fields, relationships) without WordPress, ACF, or GraphQL conventions.
- **Principle VI (Deterministic Generation Over AI Code Generation)**: PASSED. Assembly is a pure, repeatable functional compiler without LLM calls during code or specification generation.
- **Principle VII (Human Review Before Generation)**: PASSED. SiteSpec transitions to `candidate` and requires explicit human review and sign-off before reaching `approved` status. Downstream compilers reject unapproved specs.
- **Principle IX (Versionable Specifications)**: PASSED. All output specs are deterministically serialized with canonical key sorting and SHA-256 cryptographic hashing (`contentHash`).
- **Principle XI (Separation Of Concerns)**: PASSED. Pure transformation logic is isolated in `packages/sitespec-assembly`, separate from filesystem/CLI orchestration in `packages/sitespec-generator`.
- **Non-Negotiable Constraints 1–10**: PASSED. Zero coupling to Astro, WordPress, ACF, WPGraphQL, or Cloudflare in the generator core.

## Project Structure

### Documentation (this feature)

```text
specs/012-sitespec-generator-v1/
├── spec.md              # Feature specification
├── plan.md              # This file (/speckit-plan output)
├── research.md          # Technology decisions & rationale
├── data-model.md        # Entities, schemas, lifecycle state diagram
├── quickstart.md        # Runnable verification guide
├── contracts/           # API and engine contracts
│   └── generator-engine.contract.ts
└── checklists/
    └── requirements.md  # Spec quality checklist
```

### Source Code (repository root)

```text
packages/sitespec-assembly/
├── package.json
├── tsconfig.json
├── src/
│   ├── index.ts
│   ├── types/
│   │   ├── bundle.ts
│   │   ├── diagnostics.ts
│   │   ├── mapping.ts
│   │   └── report.ts
│   ├── validation/
│   │   ├── cross-validator.ts
│   │   ├── entity-references.validator.ts
│   │   ├── route-collisions.validator.ts
│   │   └── token-references.validator.ts
│   ├── mapping/
│   │   ├── business.mapper.ts
│   │   ├── architecture.mapper.ts
│   │   ├── content.mapper.ts
│   │   └── design.mapper.ts
│   ├── assembly/
│   │   ├── assembler.ts
│   │   ├── normalizer.ts
│   │   └── canonical-hash.ts
│   └── provenance/
│       └── provenance-tracker.ts
└── tests/
    ├── fixtures/
    │   ├── business-profile.fixture.ts
    │   ├── architecture.fixture.ts
    │   ├── content-model.fixture.ts
    │   └── design-system.fixture.ts
    ├── mapping/
    ├── validation/
    └── assembler.test.ts

packages/sitespec-generator/
├── package.json
├── tsconfig.json
├── src/
│   ├── index.ts
│   ├── cli/
│   │   ├── index.ts
│   │   ├── commands/
│   │   │   ├── generate.command.ts
│   │   │   ├── validate.command.ts
│   │   │   └── approve.command.ts
│   ├── services/
│   │   ├── generator.service.ts
│   │   ├── bundle-loader.service.ts
│   │   └── approval.service.ts
│   └── reports/
│       └── markdown-report-formatter.ts
└── tests/
    ├── services/
    ├── cli/
    └── e2e-assembly.test.ts
```

## Implementation Milestones & Progression

### Milestone 1: SiteSpec Assembly Core & Bundle Models (`packages/sitespec-assembly`)
- Define TypeScript types and Zod schemas for `BlueprintBundle`, `BundleMetadata`, `ValidationDiagnostic`, and `SynthesisReport`.
- Implement `BundleLoader` to ingest the four upstream planning blueprints from file system or memory.
- Implement canonical JSON serializer and deterministic SHA-256 `computeCanonicalHash` utility.

### Milestone 2: Blueprint Mapping Engine
- Implement `business.mapper.ts`: maps `BusinessProfile` to SiteSpec `business` and site metadata.
- Implement `architecture.mapper.ts`: maps `ArchitectureBlueprint` to SiteSpec `pages`, `navigation`, and `journeys`.
- Implement `content.mapper.ts`: maps `ContentModelBlueprint` to SiteSpec `contentModel` (`entities`, `fields`, `relationships`, `taxonomies`).
- Implement `design.mapper.ts`: maps `DesignSystemBlueprint` to SiteSpec `designTokens` (palette, typography, spacing, elevations).
- Implement `ProvenanceTracker` to attach trace metadata to synthesized nodes.

### Milestone 3: Pre-Synthesis Consistency Validation
- Implement `CrossValidator` executing pre-synthesis integrity checks across the bundled blueprints:
  - Verify every component dataBinding references a defined content entity.
  - Verify navigation links resolve to declared pages or valid external URIs.
  - Verify layout rules resolve to defined design tokens.
  - Detect route collisions between static page slugs and entity archive paths.
- Emit structured `ValidationDiagnostic` objects with error codes, JSON paths, and remediation suggestions.

### Milestone 4: Assembly Orchestration & Normalization
- Implement `SiteSpecAssembler.assemble(bundle, options)`:
  - Runs cross-validation (aborts on blocking errors).
  - Executes mappers in deterministic order.
  - Normalizes canonical structures and applies explicit schema defaults.
  - Passes synthesized document through `@sitespec/validation` to ensure 100% downstream compliance.
  - Computes `contentHash` and generates `SynthesisReport`.

### Milestone 5: Generator Service & Review Experience (`packages/sitespec-generator`)
- Implement `GeneratorService` for workspace file ingestion, output writing, and artifact bundles.
- Implement `MarkdownReportFormatter` generating human-readable synthesis summaries and provenance breakdown tables for stakeholders.
- Implement CLI commands (`sitespec-gen generate`, `sitespec-gen validate`, `sitespec-gen approve`).

### Milestone 6: Approval Workflow, Industry Scenarios & Downstream Integration
- Implement `ApprovalService` enforcing the `candidate` $\rightarrow$ `approved` lifecycle transition and hash verification.
- Create multi-industry integration test suites (Professional Services, Dental/Healthcare, SaaS) verifying end-to-end blueprint-to-SiteSpec generation.
- Verify seamless end-to-end compilation with existing downstream packages (`packages/astro-generator`, `packages/wordpress-adapter`, `packages/acf-adapter`, `packages/wpgraphql-adapter`).
