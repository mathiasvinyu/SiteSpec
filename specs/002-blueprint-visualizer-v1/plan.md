# Implementation Plan: Blueprint Visualizer v1

**Branch**: `blueprint-visualizer-v1` | **Date**: 2026-11-01 | **Spec**: [spec.md](./spec.md)

**Input**: Feature specification from `specs/002-blueprint-visualizer-v1/spec.md`

## Summary

Design and implement Blueprint Visualizer v1 as the primary human-facing layer for trust, transparency, and governance in the SiteSpec platform. The visualizer transforms structured YAML/JSON planning blueprints (Business Profile, Architecture, Content Model, Design System, SiteSpec) into interactive, navigable, and auditable visual models (Trees, Graphs, Swatches, and Lineage Chains) within a strictly read-only review and approval workflow.

The architecture decomposes into five modular TypeScript packages: `visualization-core`, `tree-renderer`, `graph-renderer`, `sitespec-explorer`, and `blueprint-visualizer`, with CLI bindings and self-contained static HTML review bundle exports.

## Technical Context

**Language/Version**: TypeScript 5.5.4, Node.js >= 20.0.0 (ES Modules)  
**Primary Dependencies**: Zero external runtime graphics libraries for core layout engines; native SVG/HTML5 canvas with reactive CSS transforms; Zod 3.23.8 for validation schemas; yaml 2.6.0.  
**Storage**: File-system based (canonical YAML/JSON specifications, standalone HTML exports, and JSON approval manifests). Strictly read-only on specification files.  
**Testing**: Vitest 2.1.0 (unit tests, rendering snapshots, graph layout assertions, large-scale stress tests).  
**Target Platform**: Node.js CLI runtime + Modern Evergreen Desktop Browsers (Chrome, Firefox, Safari, Edge).  
**Project Type**: Monorepo packages (`packages/*`) with CLI integration (`@sitespec/core`).  
**Performance Goals**: Initial render of large enterprise blueprints (500 pages, 100 entities) in < 2 seconds in browser; layout calculation in < 150ms in Node test runner.  
**Constraints**: Fully offline-capable, zero external CDN or SaaS tracking dependencies, non-destructive (no in-place modification of specifications).  
**Scale/Scope**: Supports full specification lifecycles from single landing pages to 500+ page enterprise web architectures.

## Constitution Check

*GATE: Checked before Phase 0 and re-evaluated post-Phase 1 design.*

- **Principle I (The Specification Is The Product)**: PASSED. The visualizer reads and visualizes the canonical specification without bypassing or creating divergent representations.
- **Principle II (Specification First)**: PASSED. Formal visualization and lineage contracts are established before adapter implementation.
- **Principle III (Single Source Of Truth)**: PASSED. Strictly read-only; no manual edits to output files or specifications.
- **Principle VI (Deterministic Generation)**: PASSED. Layout engines and lineage mappings are deterministic and testable.
- **Principle VII (Human Review Before Generation)**: PASSED. Direct enabler of this core doctrine, providing governance completeness badges and approval manifests prior to code generation.
- **Principle XI (Separation Of Concerns)**: PASSED. Five decoupled packages separating core math, renderers, domain explorer, and CLI orchestration.
- **Principle XII (Vendor Independence)**: PASSED. Zero third-party cloud graphing services or proprietary runtime dependencies.

## Project Structure

### Documentation (this feature)

```text
specs/002-blueprint-visualizer-v1/
├── spec.md              # Feature specification
├── plan.md              # Implementation plan
├── research.md          # Phase 0 research decisions
├── data-model.md        # Phase 1 data entities and lineage contracts
├── quickstart.md        # Phase 1 validation and verification guide
├── contracts/           # Phase 1 interface contracts
│   └── visualizer-contracts.md
├── checklists/
│   └── requirements.md  # Spec quality validation checklist
└── tasks.md             # Implementation tasks (created in next step via /speckit-tasks)
```

### Source Code (Packages Architecture)

```text
packages/
├── visualization-core/     # Abstract graph/tree models, viewport transforms, styles
├── tree-renderer/          # Hierarchical layout math and SVG/HTML tree renderer
├── graph-renderer/         # DAG and orthogonal graph layout engine and SVG renderer
├── sitespec-explorer/      # Blueprint-specific visual components & lineage mapping
│   ├── business-viewer/
│   ├── architecture-viewer/
│   ├── journey-viewer/
│   ├── content-viewer/
│   ├── design-viewer/
│   ├── sitespec-viewer/
│   ├── lineage-viewer/
│   └── governance-dashboard/
└── blueprint-visualizer/   # Unified API, CLI commands, and standalone HTML bundler
```

## Phase Strategy & Deliverables

1. **Phase 0 (Research & Decisions)**: Complete. Documented in `research.md`.
2. **Phase 1 (Design & Contracts)**: Complete. Documented in `data-model.md`, `contracts/visualizer-contracts.md`, and `quickstart.md`.
3. **Phase 2 (Tasks & Implementation)**: Next phase to be executed via `/speckit-tasks`.
