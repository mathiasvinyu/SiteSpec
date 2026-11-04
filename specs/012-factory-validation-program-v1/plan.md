# Implementation Plan: Specification Factory Validation Program v1

**Branch**: `specification-factory-validation-program-v1` | **Date**: 2026-11-04 | **Spec**: [spec.md](spec.md)

**Input**: Feature specification from `/specs/012-factory-validation-program-v1/spec.md`

## Summary

The Specification Factory Validation Program v1 is a platform-validation initiative that shifts focus from speculative feature development to empirically proving whether SiteSpec reliably delivers production-ready projects across diverse real-world industries. It establishes a test harness to run 10 complete projects (spanning Professional Services, Local Business, Digital, and Complex Multi-location Enterprise) through the full 8-stage lifecycle (`Discovery → Architecture → Content Model → Design System → SiteSpec → Review → Generation → Deployment`). It evaluates each project across 5 distinct quality dimensions (Planning, SiteSpec, Generated Site, Accelerator, AI Refinement), categorizes systemic platform weaknesses (missing planning patterns, weak accelerators, schema gaps, UX checkpoints), and delivers the **Project Validation Dashboard v1**.

## Technical Context

**Language/Version**: TypeScript 5.3+ / Node.js 20+ (Verified environment: Node v26.11.0)

**Primary Dependencies**: Vitest, Zod, existing workspace packages (`@sitespec/business-discovery`, `@sitespec/information-architecture`, `@sitespec/content-model`, `@sitespec/sitespec-generator`, `@sitespec/astro-generator`, `@sitespec/governance-model`, `@sitespec/review-workflow`)

**Storage**: In-memory execution state, file-based specification fixtures (`tests/fixtures/factory-validation/`), and serialized JSON dashboard reports (`validation-dashboard.json`)

**Testing**: Vitest (`tests/matrix/factory-validation-program.test.ts`, unit and integration tests)

**Target Platform**: Node.js runtime / Cross-platform CLI / CI environment

**Project Type**: Monorepo platform engine, test harness, CLI tooling, and validation dashboard

**Performance Goals**: Full 10-project matrix lifecycle execution and scoring under 30 seconds in CI

**Constraints**: Adherence to SiteSpec Constitution (spec-first, zero direct LLM production code emission, strict adapter boundaries, deterministic reproducibility)

**Scale/Scope**: 10 distinct industry archetypes, 5 scoring dimensions, 4 post-generation refinement mutation scenarios, 4 discovery categorization buckets

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

- [x] **Principle I (The Specification Is The Product)**: Canonical SiteSpec JSON specifications remain the sole durable product artifact for every validation project.
- [x] **Principle II (Specification First)**: Validation metrics score specification completeness and integrity before generation.
- [x] **Principle III (Single Source Of Truth)**: No generated source code becomes the authoritative source of truth; all refinements mutate the specification.
- [x] **Principle IV & V (Framework & CMS Agnostic)**: Specifications use abstract domain components and content models, completely decoupled from Astro or WordPress specifics.
- [x] **Principle VI (Deterministic Generation)**: All generated code is emitted by deterministic code generators; zero LLM code generation.
- [x] **Principle VII (Human Review Before Generation)**: Lifecycle verifies that review and governance checkpoints are enforced prior to generation.
- [x] **Principle VIII (Replaceable Adapters)**: Multi-target adapter readiness (Astro, Next.js) is validated cleanly behind adapter interfaces.
- [x] **Non-Negotiable Constraints (Section 11)**: All 10 constraints are strictly upheld (no direct AI code, no Astro/WordPress/ACF leakage in specs, no cloud lock-in).

*Gate Status*: PASSED.

## Project Structure

### Documentation (this feature)

```text
specs/012-factory-validation-program-v1/
├── plan.md              # Implementation Plan
├── research.md          # Phase 0 Research findings and decisions
├── data-model.md        # Phase 1 Data Model & Types
├── quickstart.md        # Phase 1 Quickstart Guide
├── contracts/           # Phase 1 Interface contracts
│   └── factory-validation.contract.ts
└── checklists/
    └── requirements.md  # Specification Quality Checklist
```

### Source Code Architecture

```text
packages/factory-validation-engine/
├── src/
│   ├── types.ts                     # Validation project, scorecard, finding types
│   ├── lifecycle-runner.ts          # 8-stage lifecycle orchestration
│   ├── scorers/
│   │   ├── planning-scorer.ts       # Architecture, journey, entity scoring
│   │   ├── sitespec-scorer.ts       # Schema and semantic validation scoring
│   │   ├── generated-site-scorer.ts # Build & route compilation scoring
│   │   ├── accelerator-scorer.ts    # Accelerator utility vs noise scoring
│   │   └── refinement-scorer.ts     # Impact & diff intelligibility scoring
│   ├── archetypes/                  # 10 industry archetype definitions
│   │   ├── professional-services/   # Accounting, Law, Consulting
│   │   ├── local-business/          # Veterinary, Construction, Medical
│   │   ├── digital/                 # SaaS, Marketing Agency, Online Course
│   │   └── complex/                 # Multi-location Enterprise
│   ├── refinements/                 # Standard mutation scenarios
│   │   ├── add-careers.ts
│   │   ├── add-location.ts
│   │   ├── improve-lead-gen.ts
│   │   └── add-resource-library.ts
│   ├── dashboard-aggregator.ts      # Program rollup & strategic findings
│   └── index.ts
└── tests/
    └── engine.test.ts

src/cli/commands/
└── validation-commands.ts           # CLI commands (validate:project, validate:matrix, validate:dashboard)

tests/matrix/
└── factory-validation-program.test.ts # E2E 10-project matrix test
```

## Implementation Phases

### Phase 0: Research & Foundation (Complete)
- [x] Researched 8-stage lifecycle runner integration.
- [x] Defined 5-dimensional scoring model (PQ, SQ, GQ, AQ, RQ).
- [x] Defined 10 industry archetype requirements and test parameters.
- [x] Formulated refinement mutation scenarios and dashboard aggregation.
- [x] Documented in `research.md`.

### Phase 1: Design & Contracts (Complete)
- [x] Defined data model in `data-model.md`.
- [x] Created interface contracts in `contracts/factory-validation.contract.ts`.
- [x] Generated step-by-step verification quickstart in `quickstart.md`.
- [x] Re-evaluated Constitution Check.

### Phase 2: Next Steps (Ready for `/speckit-tasks`)
- Implement `packages/factory-validation-engine` core types and scoring engines.
- Author the 10 archetype specifications across the 4 sectors.
- Implement the 4 refinement mutation stress-testers.
- Implement the Project Validation Dashboard v1 aggregator and CLI reporter.
- Create automated E2E tests in `tests/matrix/factory-validation-program.test.ts`.
