# Implementation Plan: Unified Headless Monorepo & Spin Orchestration

**Branch**: `feature/headless-payload-cms` | **Date**: 2026-11-13 | **Spec**: [spec.md](./spec.md)

**Input**: Feature specification from `/specs/018-unified-headless-monorepo/spec.md`

## Summary

Implement the **Unified Headless Monorepo Orchestrator** in `@sitespec/core`. When generating with `--cms payload`, the engine coordinates the generation of a dual-app workspace containing `apps/web` (Astro) and `apps/cms` (Payload), with root workspace scripts (`pnpm dev`), pre-wired `.env` configurations, and the canonical `sitespec.yaml` at the root.

## Technical Context

**Language/Version**: TypeScript 5.5+ (ES2022 target, NodeNext modules)  
**Primary Dependencies**: `@sitespec/core`, `@sitespec/astro-generator`, `@sitespec/payload-adapter`  
**Monorepo Workspace Format**: PNPM Workspace (`pnpm-workspace.yaml`, `package.json` with parallel filter scripts)  
**Testing**: Vitest (`tests/e2e/headless-monorepo-spin.test.ts`)  
**Target Platform**: Node.js 20+, Mac/Linux/Windows  
**Project Type**: Orchestrator & CLI Tool  
**Performance Goals**: Generate entire monorepo in $< 2\text{s}$  
**Constraints**: Pure static generation (`--cms none`) must remain flat without monorepo wrapper.

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

- [x] **Principle I (The Specification Is The Product)**: Canonical `sitespec.yaml` is copied to the monorepo root as the single source of truth. Both apps are strictly compiled derivatives.
- [x] **Principle III (Single Source Of Truth)**: Both frontend and backend are completely regenerated from `sitespec.yaml`.
- [x] **Principle VI (Deterministic Generation)**: Monorepo output is 100% deterministic and reproducible across operating systems.
- [x] **Principle VIII (Replaceable Adapters)**: Either `apps/web` or `apps/cms` can be swapped for an alternative adapter without touching the other.

## Project Structure

### Documentation (this feature)

```text
specs/018-unified-headless-monorepo/
├── spec.md              # Feature specification
├── plan.md              # Implementation plan
├── research.md          # Monorepo architecture & workspace design
└── tasks.md             # Actionable task list
```

### Source Code

```text
src/
└── cli/
    ├── spin-orchestrator.ts           # Core monorepo generation orchestrator
    └── sitespec.ts                    # Register 'sitespec spin' command
tests/
└── e2e/
    └── headless-monorepo-spin.test.ts # E2E tests for monorepo generation
```

## Implementation Phases

### Phase 1: Spin Orchestrator (`src/cli/spin-orchestrator.ts`)
- Implement `spinHeadlessWorkspace(spec, options)`:
  - Writes root `package.json`, `pnpm-workspace.yaml`, `.gitignore`, and `README.md`.
  - Copies formatted `sitespec.yaml` to workspace root.
  - Invokes `generateAstroSite(spec, { outDir: path.join(outDir, 'apps/web'), projectName: 'web', cms: 'payload' })`.
  - Invokes `payloadAdapter.generate(spec, { outDir: path.join(outDir, 'apps/cms') })`.
  - Pre-populates `apps/web/.env` and `apps/cms/.env`.

### Phase 2: CLI Command Registration (`src/cli/sitespec.ts`)
- Add `sitespec spin <directory>` supporting `--archetype <name>` and `--cms <payload|none>`.
- Wire existing `sitespec generate` to support `--headless` / `--cms payload`.

### Phase 3: Automated Testing & Verification
- Create `tests/e2e/headless-monorepo-spin.test.ts`.
- Verify full workspace structure, cross-app `.env` bindings, and scripts.
- Run monorepo typecheck and test runs (`pnpm test` and `pnpm run test:browser`).
