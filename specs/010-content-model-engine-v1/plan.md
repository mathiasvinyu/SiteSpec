# Implementation Plan: Content Model Engine v1

**Branch**: `content-model-engine-v1` | **Date**: 2026-10-31 | **Spec**: [spec.md](./spec.md)

**Input**: Feature specification from `specs/010-content-model-engine-v1/spec.md`

## Summary

Design and implement Content Model Engine v1 to transform approved `BusinessProfile` and `ArchitectureBlueprint` specifications into canonical, technology-independent `ContentModelBlueprint` artifacts. The engine plans domain content entities, typed field structures, inter-entity relationships, taxonomies, global settings, and reusable content units across diverse business archetypes. It is delivered across two decoupled packages: `packages/content-blueprint` (canonical data model, Zod schemas, two-tier validators, and JSON Schema serialization) and `packages/content-model` (domain planning engines, heuristics, review services, and approval workflows).

## Technical Context

**Language/Version**: TypeScript 5.4+ / Node.js 20+  
**Primary Dependencies**: `zod` (v3.23+), monorepo workspace dependencies (`packages/business-discovery`, `packages/architecture-blueprint`)  
**Storage**: File-system versioned JSON / YAML documents (`ContentModelBlueprint`)  
**Testing**: Vitest (`npm test`) with golden fixtures for multiple industry scenarios  
**Target Platform**: Node.js runtime / Next.js platform integration  
**Project Type**: Monorepo packages (Domain model & Synthesis engine)  
**Performance Goals**: Blueprint generation < 500ms deterministic execution; < 3s in test suite  
**Constraints**: 100% technology-independent blueprint; zero WordPress, ACF, Astro, GraphQL, or HTML/CSS leakage; 100% deterministic testability offline  
**Scale/Scope**: Support for complex multi-entity domain models (10+ entities, 50+ fields, N:M relationships, multi-level taxonomies)

## Constitution Check

*GATE: Passed before Phase 0 research. Re-checked after Phase 1 design.*

- [x] **I. The Specification Is The Product**: `ContentModelBlueprint` is a formal, self-contained domain specification that acts as the authoritative content architecture before downstream generation.
- [x] **II. Specification First**: Canonical schema defined in `data-model.md` and `packages/content-blueprint` before generator or UI implementations.
- [x] **III. Single Source Of Truth**: The blueprint is the sole canonical source of content structure; WordPress CPTs and ACF groups are future derived outputs.
- [x] **IV. Framework-Agnostic Design**: Zero imports or constructs of Astro, Next.js, React, or UI component code.
- [x] **V. CMS-Agnostic Design**: Content entities, fields, and taxonomies defined strictly in abstract domain terms; zero `wp_`, ACF, or GraphQL constructs.
- [x] **VI. Deterministic Generation Over AI Code Generation**: The engine uses deterministic rules and industry heuristics as core scaffolding with schema-constrained AI augmentation.
- [x] **VII. Human Review Before Generation**: Explicit human review, editing, and approval workflow is a required first-class stage (`draft` → `in-review` → `changes-requested` → `approved`).
- [x] **XI. Separation Of Concerns**: Strict package boundaries between blueprint model (`packages/content-blueprint`) and planning engines (`packages/content-model`).
- [x] **XV. Explicit Specifications Over Implicit Behaviour**: Explicit field types, validations, relationship cardinalities, and taxonomy associations without hidden defaults.

## Project Structure

### Documentation (this feature)

```text
specs/010-content-model-engine-v1/
├── spec.md                   # Feature specification
├── plan.md                   # Implementation plan
├── research.md               # Phase 0: Research & architectural decisions
├── data-model.md             # Phase 1: Canonical blueprint data model
├── quickstart.md             # Phase 1: Verification and execution scenarios
├── checklists/
│   └── requirements.md       # Quality checklist
└── contracts/
    └── content-model-contracts.md # Phase 1: Engine & service interfaces
```

### Source Code (repository root)

```text
packages/
├── content-blueprint/                 # Canonical schemas & validation
│   ├── src/
│   │   ├── schemas/
│   │   │   ├── blueprint.schema.ts    # Root ContentModelBlueprint Zod schema
│   │   │   ├── entity.schema.ts       # ContentEntity & field schemas
│   │   │   ├── field-types.schema.ts  # Canonical field types & constraints
│   │   │   ├── relationship.schema.ts # ContentRelationship & cardinality
│   │   │   ├── taxonomy.schema.ts     # ContentTaxonomy schemas
│   │   │   ├── global-settings.schema.ts # Sitewide settings schema
│   │   │   └── reusable.schema.ts     # Reusable content block schema
│   │   ├── types/
│   │   │   └── index.ts               # Inferred TypeScript interfaces
│   │   ├── validation/
│   │   │   ├── syntactic-validator.ts # Zod-based schema parser
│   │   │   ├── semantic-validator.ts  # Referential integrity & graph validation
│   │   │   └── index.ts
│   │   └── index.ts
│   ├── package.json
│   ├── tsconfig.json
│   └── tests/
│       ├── schema.test.ts
│       └── semantic-validation.test.ts
│
└── content-model/                     # Synthesis & Planning Engines
    ├── src/
    │   ├── engines/
    │   │   ├── content-model-engine.ts# Orchestrator pipeline
    │   │   ├── entity-planner.ts      # Entity extraction & planning
    │   │   ├── field-planner.ts       # Field type & constraint derivation
    │   │   ├── relationship-planner.ts# Relational association mapping
    │   │   ├── taxonomy-planner.ts    # Category & tag planning
    │   │   ├── global-settings-planner.ts # Sitewide defaults synthesis
    │   │   └── reuse-planner.ts       # Cross-page reusable content analysis
    │   ├── review/
    │   │   └── review-service.ts      # State transitions, mutations & approvals
    │   ├── archetypes/
    │   │   ├── professional-services.ts
    │   │   ├── healthcare.ts
    │   │   ├── construction.ts
    │   │   ├── saas.ts
    │   │   └── index.ts
    │   └── index.ts
    ├── package.json
    ├── tsconfig.json
    └── tests/
        ├── entity-planner.test.ts
        ├── field-planner.test.ts
        ├── relationship-planner.test.ts
        ├── taxonomy-planner.test.ts
        ├── end-to-end.test.ts
        └── fixtures/
```

## Milestones & Incremental Delivery

### Milestone 1: Canonical Content Model Blueprint & Validation (`packages/content-blueprint`)
- Implement Zod schemas and TypeScript types for `ContentEntity`, `ContentField`, `ContentRelationship`, `ContentTaxonomy`, `GlobalSettingsDefinition`, and `ReusableContentBlock`.
- Implement two-tier validator: syntactic validation (schema conforming) and semantic validation (referential integrity, foreign key targets, unique keys).
- Add unit tests verifying schema correctness, error paths, and non-leakage linting.

### Milestone 2: Entity & Field Planning Engines (`packages/content-model`)
- Implement `EntityPlanner` to analyze `ArchitectureBlueprint` page types and section intents alongside `BusinessProfile` offerings.
- Implement `FieldPlanner` to assign typed fields, sensible defaults, and constraints to each planned entity.
- Implement archetype heuristics for professional services, healthcare, construction, and SaaS.
- Unit tests verifying entity and field structures across industry fixtures.

### Milestone 3: Relationship & Taxonomy Planning Engines
- Implement `RelationshipPlanner` detecting references (`1:1`, `1:N`, `N:M`), source/target entities, and inverse field names.
- Implement `TaxonomyPlanner` establishing hierarchical categories and flat tags mapped to entities.
- Unit tests verifying relational referential integrity and taxonomy associations.

### Milestone 4: Global Settings & Content Reuse Strategy
- Implement `GlobalSettingsPlanner` extracting sitewide identity, contact, social, and SEO defaults.
- Implement `ReusePlanner` detecting recurring section patterns and designating reusable blocks.
- Unit tests validating global schema completeness and reuse contracts.

### Milestone 5: Content Model Engine Orchestration & Review Workflow
- Implement `ContentModelEngine` orchestrating the complete transformation pipeline.
- Implement `ReviewService` supporting state transitions (`draft` → `in-review` → `changes-requested` → `approved`), entity/field mutations, and cryptographic spec hashing.
- Comprehensive end-to-end integration tests verifying generation from real `BusinessProfile` and `ArchitectureBlueprint` fixtures.
