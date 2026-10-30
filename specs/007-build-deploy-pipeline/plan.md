# Implementation Plan: Build & Deployment Pipeline v1

**Branch**: `end-to-end-build` | **Date**: 2026-10-30 | **Spec**: [specs/007-build-deploy-pipeline/spec.md](spec.md)

**Input**: Feature specification from `/specs/007-build-deploy-pipeline/spec.md`

## Summary

Build & Deployment Pipeline v1 provides a deterministic orchestration engine that transforms a canonical SiteSpec into a complete, verified, deployable website stack. The implementation is split into two major phases:
1. **MVP Milestone (Pre-Deployment)**: End-to-end orchestration (`SiteSpec → Validate → Generate WordPress/ACF/WPGraphQL/Astro → Build Verification → Package (.sitespec-pkg)`). This completely isolates generator and build issues from cloud deployment concerns and guarantees deterministic, reproducible artifacts offline.
2. **Deployment Milestone**: Pluggable deployment abstraction layer (`packages/deployment-adapter`) with a concrete Cloudflare Pages adapter (`packages/cloudflare-adapter`), delivering verified packages to live cloud hosting without contaminating SiteSpec.

## Technical Context

**Language/Version**: TypeScript 5.5+, Node.js >= 20.0.0
**Primary Dependencies**:
- `@sitespec/core` (Validation Engine, canonical types)
- `@sitespec/wordpress-adapter` (WordPress post type & taxonomy generation)
- `@sitespec/acf-adapter` (ACF field groups & JSON sync)
- `@sitespec/wpgraphql-adapter` (WPGraphQL exposure & schema generation)
- `@sitespec/astro-generator` (Astro frontend code generation)
- `zod` (runtime schema validation for configs & manifests)
- `vitest` (test runner)
**Storage**: File system for reproducible build packages (`.sitespec-pkg/` content trees and manifests)
**Testing**: Vitest unit, integration, pipeline stage, and golden snapshot tests
**Target Platform**: Node.js runtime (macOS, Linux CI), Cloudflare Pages hosting target
**Project Type**: Monorepo packages (`packages/build-pipeline`, `packages/deployment-adapter`, `packages/cloudflare-adapter`)
**Performance Goals**:
- Full generation and verification of a standard multi-page SiteSpec in under 15 seconds
- Fast-fail within 500ms on schema or semantic validation errors
**Constraints**:
- Zero AI code generation at runtime
- SiteSpec remains the sole canonical source of truth (read-only)
- No environment credentials or deployment secrets inside SiteSpec
- All deployment providers isolated behind adapter contracts

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

| Principle | Compliance Assessment | Status |
| :--- | :--- | :--- |
| **I. The Specification Is The Product** | Pipeline is purely downstream from SiteSpec; never emits or mutates canonical specs. | ✅ PASS |
| **II. Specification First** | Specification and data models defined prior to implementation. | ✅ PASS |
| **III. Single Source Of Truth** | Canonical SiteSpec is the sole source of domain semantics; build artifacts are derived. | ✅ PASS |
| **IV. Framework-Agnostic Design** | Pipeline coordinates framework generators without encoding framework rules into specs. | ✅ PASS |
| **V. CMS-Agnostic Design** | CMS adapters run as downstream consumers; no WordPress/ACF specifics leak into pipeline core. | ✅ PASS |
| **VI. Deterministic Generation** | Pure functions and pinned dependency graph guarantee reproducible build outputs. | ✅ PASS |
| **VII. Human Review Before Generation** | Pre-flight validation gate and inspection of verification reports before deployment. | ✅ PASS |
| **VIII. Replaceable Adapters** | Deployment providers quarantined in `packages/deployment-adapter` and `packages/cloudflare-adapter`. | ✅ PASS |
| **IX. Versionable Specifications** | Packaging bundles include immutable snapshot, hash provenance, and generator versions. | ✅ PASS |
| **X. Regenerable Websites** | Full clean rebuild capability guarantees 100% regeneration from spec alone. | ✅ PASS |
| **XI. Separation Of Concerns** | Strict module boundaries between orchestration, generator adapters, packaging, and cloud deploy. | ✅ PASS |
| **XII. Vendor Independence** | Cloudflare Pages is an adapter; core pipeline has zero Cloudflare imports or assumptions. | ✅ PASS |
| **XIII. Open Architecture** | Documented pipeline contracts, manifest schemas, and CLI commands. | ✅ PASS |
| **XIV. Automation With Human Oversight** | Build verification gates deployment; deploy dry-run mode supported. | ✅ PASS |
| **XV. Explicit Specifications Over Implicit** | All environment bindings explicitly declared in `EnvironmentConfig`. | ✅ PASS |

## Project Structure

### Documentation (this feature)

```text
specs/007-build-deploy-pipeline/
├── spec.md
├── plan.md
├── research.md
├── data-model.md
├── quickstart.md
├── contracts/
│   ├── pipeline-orchestrator-contract.md
│   └── deployment-adapter-contract.md
└── checklists/
    └── requirements.md
```

### Source Code Structure

```text
packages/
├── build-pipeline/
│   ├── package.json
│   ├── tsconfig.json
│   ├── src/
│   │   ├── index.ts
│   │   ├── cli.ts
│   │   ├── orchestrator.ts
│   │   ├── stages/
│   │   │   ├── validate-stage.ts
│   │   │   ├── generate-cms-stage.ts
│   │   │   ├── generate-astro-stage.ts
│   │   │   ├── verify-stage.ts
│   │   │   ├── package-stage.ts
│   │   │   └── deploy-stage.ts
│   │   ├── verification/
│   │   │   ├── astro-verifier.ts
│   │   │   ├── graphql-verifier.ts
│   │   │   └── artifact-verifier.ts
│   │   ├── packaging/
│   │   │   └── packager.ts
│   │   ├── environment/
│   │   │   └── env-loader.ts
│   │   └── types.ts
│   └── test/
│       ├── orchestrator.test.ts
│       ├── verification.test.ts
│       ├── packaging.test.ts
│       └── pipeline-e2e.test.ts
├── deployment-adapter/
│   ├── package.json
│   ├── tsconfig.json
│   ├── src/
│   │   ├── index.ts
│   │   ├── types.ts
│   │   └── registry.ts
│   └── test/
│       └── registry.test.ts
└── cloudflare-adapter/
    ├── package.json
    ├── tsconfig.json
    ├── src/
    │   ├── index.ts
    │   ├── cloudflare-adapter.ts
    │   └── types.ts
    └── test/
        ├── cloudflare-adapter.test.ts
        └── cloudflare-e2e.test.ts
```

## Architecture & Execution Flow

```text
 Canonical SiteSpec (JSON/YAML) + Environment Config
                      │
                      ▼
 ┌────────────────────────────────────────────────────────┐
 │ Stage 1: Validation Engine                             │
 │ - Syntactic schema check                               │
 │ - Semantic referential integrity                       │
 └──────────────────────┬─────────────────────────────────┘
                        │ (Pass)
                        ▼
 ┌────────────────────────────────────────────────────────┐
 │ Stage 2: CMS Generation                                │
 │ - WordPress Adapter (Post types & Taxonomies)          │
 │ - ACF Adapter (Field groups & ACF JSON sync)           │
 │ - WPGraphQL Adapter (Schema exposure & types)          │
 └──────────────────────┬─────────────────────────────────┘
                        │
                        ▼
 ┌────────────────────────────────────────────────────────┐
 │ Stage 3: Frontend Generation                           │
 │ - Astro Generator (Pages, Components, Data Fetchers)   │
 └──────────────────────┬─────────────────────────────────┘
                        │
                        ▼
 ┌────────────────────────────────────────────────────────┐
 │ Stage 4: Build Verification                            │
 │ - Astro project build compilation check                │
 │ - GraphQL exposure & query contract conformance        │
 │ - Output structure integrity check                     │
 └──────────────────────┬─────────────────────────────────┘
                        │ (Pass)
                        ▼
 ┌────────────────────────────────────────────────────────┐
 │ Stage 5: Artifact Packaging                            │
 │ - Assemble .sitespec-pkg directory                     │
 │ - Generate manifest.json (provenance + hashes)         │
 │ - Generate verification-report.json                    │
 └──────────────────────┬─────────────────────────────────┘
                        │
      [=== MVP MILESTONE COMPLETE ===]
                        │
                        ▼ (Optional / Gated)
 ┌────────────────────────────────────────────────────────┐
 │ Stage 6: Deployment Adapter                            │
 │ - Validate provider credentials (EnvironmentConfig)    │
 │ - Cloudflare Pages Direct Upload                       │
 │ - Emit DeploymentResult (Live URL, IDs)                │
 └────────────────────────────────────────────────────────┘
```

## Milestone Breakdown

### Milestone 1: Core Pipeline Architecture & Environment Model
- Package scaffolding: `packages/build-pipeline` and `packages/deployment-adapter`.
- Core type definitions, environment loader, and pipeline configuration schemas (`zod`).
- Stage lifecycle management and execution result tracking.

### Milestone 2: Generator Orchestration & Stage Pipeline
- Implement Stage 1: Validation Stage (wrapping `@sitespec/core` validator).
- Implement Stage 2: CMS Generation Stage (orchestrating `@sitespec/wordpress-adapter`, `@sitespec/acf-adapter`, `@sitespec/wpgraphql-adapter`).
- Implement Stage 3: Astro Generation Stage (invoking `@sitespec/astro-generator`).
- Fast-fail handling and stage timing metrics.

### Milestone 3: Build Verification & Artifact Packaging (MVP Milestone)
- Build verifiers: Astro build compilation check, GraphQL schema conformance, static asset checks.
- Artifact Packager: assemble `.sitespec-pkg` with immutable `sitespec.snapshot.json`, `manifest.json` with SHA-256 provenance hashes, and `verification-report.json`.
- Integration test for MVP: SiteSpec → Generate → Build → Package end-to-end without cloud deployment.

### Milestone 4: Deployment Abstraction & Cloudflare Pages Adapter
- Scaffolding `packages/cloudflare-adapter` implementing `DeploymentAdapter`.
- Cloudflare Pages Direct Upload integration (dry-run and live modes).
- Stage 6: Deploy Stage integration into orchestrator.
- End-to-end deployment tests and CLI verification.

### Milestone 5: Deterministic Regeneration & Golden Fixture Validation
- Golden test suite running identical SiteSpec inputs repeatedly, verifying byte-for-byte and structural package equivalence.
- CLI polish (`sitespec-pipeline run`, `build`, `verify`).
- Complete documentation and verification in quickstart guide.
