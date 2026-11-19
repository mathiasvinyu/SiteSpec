# Implementation Plan: Bidirectional Headless CMS Sync & Drift Detection

**Branch**: `035-bidirectional-cms-sync` | **Date**: 2026-11-19 | **Spec**: [specs/035-bidirectional-cms-sync/spec.md](specs/035-bidirectional-cms-sync/spec.md)

**Input**: Feature specification from `specs/035-bidirectional-cms-sync/spec.md`

## Summary

Implement bidirectional synchronization and schema drift detection between SiteSpec (`sitespec.yaml`) and headless CMS instances (Payload v3 / WordPress ACF).
The system includes:
1. A **CMS Schema Introspector** that reads schema declarations from active CMS workspaces.
2. A **Drift Comparator Engine** classifying differences into `ADDED_IN_CMS`, `REMOVED_IN_CMS`, and `TYPE_MISMATCH`.
3. A **Reconciliation Mutator** using `NodeMutator` to atomically update `sitespec.yaml` preserving all existing formatting and comments.
4. Studio UI integration with a **CMS Sync Tab/Drawer** and real-time webhook listener (`POST /api/studio/cms/sync`).

## Technical Context

**Language/Version**: TypeScript 5.3+, Node.js 20+ (ESM)  
**Primary Dependencies**: `yaml` (AST-preserving document manipulation), `@sitespec/core`, Vitest  
**Storage**: Filesystem (`sitespec.yaml`, CMS collection schema files)  
**Testing**: Vitest unit & API contract test suites  
**Target Platform**: Evergreen desktop browsers, Studio HTTP server  
**Project Type**: Tooling & Full-Stack Engine (Studio Server + Comparison Engine)  
**Performance Goals**: Drift computation $< 200\text{ ms}$; spec reconciliation $< 300\text{ ms}$  
**Constraints**: Zero destruction of existing comments or formatting in `sitespec.yaml`; clear demarcation between breaking and non-breaking drift.

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

- **Principle I (The Specification is the Product)**: PASSED. Reconciliation incorporates external CMS edits back into `sitespec.yaml` to ensure the specification remains the definitive product.
- **Principle III (Single Source of Truth)**: PASSED. Prevents silent divergence between the database/CMS layer and the specification.
- **Principle V (CMS-Agnostic Design)**: PASSED. Normalization layer converts diverse CMS schemas (Payload, WordPress, Sanity) into canonical SiteSpec entities.
- **Principle IX (Versionable Specifications)**: PASSED. Spec updates maintain clean git-friendly YAML.

## Project Structure

### Documentation (this feature)

```text
specs/035-bidirectional-cms-sync/
├── plan.md              # This file
├── research.md          # Phase 0 output
├── data-model.md        # Phase 1 output
├── quickstart.md        # Phase 1 output
├── contracts/           # Phase 1 output
│   └── http-api.md
└── tasks.md             # Phase 2 output (/speckit-tasks command)
```

### Source Code (repository root)

```text
src/
├── studio/
│   ├── cms-drift-detector.ts   # CMS schema introspection & drift comparison engine
│   ├── server.ts               # Studio server with /api/studio/cms/* endpoints & UI Drawer
│   └── types.ts                # TypeScript interfaces for drift, collections, and reconciliation
tests/
└── unit/
    └── cms-drift-detector.test.ts # Unit & integration tests for drift detection and reconciliation
```
