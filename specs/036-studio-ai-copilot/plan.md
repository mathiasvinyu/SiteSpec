# Implementation Plan: AI Specification Co-Pilot within Studio

**Branch**: `036-studio-ai-copilot` | **Date**: 2026-11-19 | **Spec**: [specs/036-studio-ai-copilot/spec.md](specs/036-studio-ai-copilot/spec.md)

**Input**: Feature specification from `specs/036-studio-ai-copilot/spec.md`

## Summary

Implement an embedded AI Specification Co-Pilot within SiteSpec Studio.
The system features:
1. A **Studio Copilot Engine** (`src/studio/copilot-engine.ts`) combining pattern-based deterministic component synthesis with AST grounding in the active `sitespec.yaml`.
2. A **Change Proposal Generator** that validates proposed schema nodes against canonical SiteSpec rules and calculates unified text/HTML line diffs.
3. A slide-out **Copilot Chat Drawer** in Studio UI with chat history, quick-action chips, and interactive diff cards.
4. Non-destructive AST patch application (`POST /api/studio/copilot/apply`) using `NodeMutator` with instant live preview reload dispatch.

## Technical Context

**Language/Version**: TypeScript 5.3+, Node.js 20+ (ESM)  
**Primary Dependencies**: `yaml` (AST preservation), `@sitespec/refinement-assistant`, `@sitespec/core`, Vitest  
**Storage**: Filesystem (`sitespec.yaml` in active workspace)  
**Testing**: Vitest unit & contract test suites  
**Target Platform**: Desktop evergreen browsers, Studio HTTP server  
**Project Type**: Tooling & AI Orchestration  
**Performance Goals**: Proposal synthesis $< 800\text{ ms}$; atomic patch and canvas update $< 400\text{ ms}$  
**Constraints**: Zero destruction of existing YAML comments or whitespace; mandatory review before mutation (Principle VII).

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

- **Principle I (The Specification is the Product)**: PASSED. Copilot modifies the canonical specification directly.
- **Principle VII (Human Review Before Generation)**: PASSED. AI never saves to disk without an explicit "Apply Changes" click on a validated diff.
- **Principle IX (Versionable Specifications)**: PASSED. Atomic patches produce clean, human-readable git diffs.

## Project Structure

### Documentation (this feature)

```text
specs/036-studio-ai-copilot/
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
│   ├── copilot-engine.ts       # Intent parsing, pattern synthesis, diff calculation
│   ├── server.ts               # HTTP endpoints (/api/studio/copilot/*) & Copilot drawer UI
│   └── types.ts                # TypeScript interfaces for Copilot messages and proposals
tests/
└── unit/
    └── studio-copilot.test.ts  # Tests for copilot reasoning, diffs, and proposal application
```
