# Implementation Plan: In-Context Visual Editing & Inspector Binding

**Branch**: `034-in-context-visual-editor` | **Date**: 2026-11-19 | **Spec**: [specs/034-in-context-visual-editor/spec.md](specs/034-in-context-visual-editor/spec.md)

**Input**: Feature specification from `specs/034-in-context-visual-editor/spec.md`

## Summary

Implement an in-context visual inspector and click-to-spec editing system within SiteSpec Studio. The feature introduces:
1. Canonical data attribute instrumentation (`data-sitespec-node`, `data-sitespec-id`, `data-sitespec-type`, `data-sitespec-variant`) in component registry templates.
2. A lightweight runtime script (`preview-bridge.js`) embedded/injected into the preview canvas iframe that handles hover overlays, element selection, and postMessage event bridging.
3. A slide-over **Inspector Drawer** in SiteSpec Studio providing property editing, visual variant selection, and section reordering.
4. Non-destructive YAML AST mutation endpoints in the Studio backend (`node-mutator.ts` using `yaml.parseDocument`) that update `sitespec.yaml` preserving formatting, indentation, and comments.

## Technical Context

**Language/Version**: TypeScript 5.3+, Node.js 20+ (ESM)  
**Primary Dependencies**: `yaml` (AST-preserving document manipulation), `@sitespec/astro-generator`, Vitest  
**Storage**: Filesystem (`sitespec.yaml` in active workspace)  
**Testing**: Vitest unit & API contract test suites  
**Target Platform**: Evergreen desktop browsers (Chrome, Safari, Firefox), local Studio HTTP server  
**Project Type**: Web Application & Tooling (Studio Server + Client Runtime)  
**Performance Goals**: Element selection to Inspector load $< 100\text{ ms}$; spec patch and canvas refresh $< 500\text{ ms}$  
**Constraints**: Zero destruction of existing formatting/comments in `sitespec.yaml`; zero runtime overhead or external dependencies added to production static builds.  
**Scale/Scope**: All standard section templates across 10 industry archetypes.

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

- **Principle I (The Specification is the Product)**: PASSED. All visual edits write directly back to `sitespec.yaml`. No transient frontend code is generated out-of-band.
- **Principle II (Specification First)**: PASSED. Component selection directly inspects and references the canonical specification tree (`pages.<slug>.sections.<index>`).
- **Principle III (Single Source of Truth)**: PASSED. `sitespec.yaml` remains the authoritative source; Studio only acts as an interactive client.
- **Principle VI (Deterministic Generation)**: PASSED. Generated components derive strictly from deterministic templates with standard instrumentation.
- **Principle IX (Versionable Specifications)**: PASSED. Non-destructive AST editing preserves comments and formatting so git diffs remain pristine and clean.

## Project Structure

### Documentation (this feature)

```text
specs/034-in-context-visual-editor/
├── plan.md              # This file
├── research.md          # Phase 0 output
├── data-model.md        # Phase 1 output
├── quickstart.md        # Phase 1 output
├── contracts/           # Phase 1 output
│   ├── postmessage-bridge.md
│   └── http-api.md
└── tasks.md             # Phase 2 output (/speckit-tasks command)
```

### Source Code (repository root)

```text
src/
├── studio/
│   ├── server.ts                 # Studio HTTP server + endpoints (/api/studio/spec-node/*)
│   ├── node-mutator.ts           # AST-preserving YAML node reader, updater, and reorderer
│   ├── preview-bridge.js         # Runtime canvas script handling pointer events & postMessage
│   └── process-orchestrator.ts   # Process management & workspace status
packages/
└── astro-generator/
    └── src/
        └── registry/
            └── templates/        # Instrumented Astro templates (Hero, SplitContent, FeatureGrid, etc.)
tests/
└── unit/
    ├── node-mutator.test.ts      # Unit tests for YAML AST manipulation and preservation
    └── in-context-inspector.test.ts # Tests for API endpoints and payload serialization
```
