# Implementation Plan: Blueprint Diff Viewer v1

**Branch**: `blueprint-diff-viewer-v1` | **Date**: 2026-11-01 | **Spec**: [spec.md](./spec.md)

**Input**: Feature specification from `specs/003-blueprint-diff-viewer-v1/spec.md`

## Summary

Design and implement Blueprint Diff Viewer v1 to empower architects, technical leads, and stakeholders to answer: *"What changed, why did it change, and what are the consequences?"* when comparing two revisions of any SiteSpec planning artefact (Business Profile, Architecture, Content Model, Design System, or full SiteSpec).

The implementation establishes five dedicated, decoupled packages:
1. `packages/diff-engine`: Structural comparison and semantic identity tracking.
2. `packages/change-analysis`: Classification model (`ADDED`, `REMOVED`, `MODIFIED`, `MOVED`, `RENAMED`) and executive summary generator.
3. `packages/impact-analysis`: Downstream blast-radius evaluation (ACF, WPGraphQL, Astro, Navigation, Styling).
4. `packages/version-history`: Version timeline management and before/after validation health delta tracking.
5. `packages/blueprint-diff`: Blueprint-specific visual diff renderers (Architecture, Content Model, Design System, SiteSpec), CLI command (`sitespec diff`), and standalone HTML report exporter.

## Technical Context

**Language/Version**: TypeScript 5.5.4, Node.js >= 20.0.0 (ES Modules)  
**Primary Dependencies**: Native TypeScript algorithms, zero external heavy diffing binaries, Zod for schema validation, yaml for specification serialization.  
**Storage**: File-system based (canonical YAML/JSON specifications, standalone HTML exports). Strictly read-only on compared files.  
**Testing**: Vitest 2.1.0 (unit tests, accuracy tests, classification tests, impact propagation tests, large specification stress tests).  
**Target Platform**: Node.js CLI runtime + Modern Evergreen Desktop Browsers (Chrome, Firefox, Safari, Edge).  
**Project Type**: Monorepo packages (`packages/*`) with CLI integration (`@sitespec/cli`).  
**Performance Goals**: Compare large specifications (50+ pages, 100+ entities) in < 200ms.  
**Constraints**: Fully offline-capable, zero external SaaS dependencies, non-destructive (no in-place modification or merging in v1).  

## Constitution Check

*GATE: Verified against SiteSpec Constitution.*

- **Principle I (The Specification Is The Product)**: PASSED. Compares specifications at the semantic domain layer, preserving specification supremacy.
- **Principle II (Specification First)**: PASSED. Formal schema and diff contracts defined before implementation.
- **Principle III (Single Source Of Truth)**: PASSED. Operates strictly read-only on the canonical specifications.
- **Principle VI (Deterministic Generation)**: PASSED. The same two versions will always produce the exact same change set and impact report.
- **Principle VII (Human Review Before Generation)**: PASSED. Directly serves this principle by illuminating changes, consequences, and validation deltas prior to generation approval.
- **Principle XI (Separation Of Concerns)**: PASSED. Clean package boundary separation across 5 packages.
- **Principle XII (Vendor Independence)**: PASSED. Self-contained logic with zero cloud dependencies.

## Project Structure

### Documentation (this feature)

```text
specs/003-blueprint-diff-viewer-v1/
├── spec.md              # Feature specification
├── plan.md              # Implementation plan
├── research.md          # Phase 0 research decisions
├── data-model.md        # Phase 1 data entities and change models
├── quickstart.md        # Phase 1 validation and verification guide
├── contracts/           # Phase 1 interface contracts
│   └── diff-contracts.md
├── checklists/
│   └── requirements.md  # Spec quality validation checklist
└── tasks.md             # Implementation tasks
```

### Source Code (Packages Architecture)

```text
packages/
├── diff-engine/         # Core structural & semantic diff engine
├── change-analysis/     # Semantic change classifier & summary generator
├── impact-analysis/     # Downstream impact propagation & blast-radius engine
├── version-history/     # Snapshot manager, timeline loader & validation delta tracker
└── blueprint-diff/      # Specialized diff viewers, CLI command & HTML exporter
```

## Phase Strategy & Deliverables

1. **Phase 0 (Research & Decisions)**: Complete. Documented in `research.md`.
2. **Phase 1 (Design & Contracts)**: Complete. Documented in `data-model.md`, `contracts/diff-contracts.md`, and `quickstart.md`.
3. **Phase 2 (Tasks & Implementation)**: Next phase to be generated via `/speckit-tasks` and executed via `/speckit-implement`.
