# Implementation Plan: 027 Studio Project Hub & AI Workspace Orchestrator

**Branch**: `feature/027-studio-project-hub` | **Date**: 2026-11-16 | **Spec**: [specs/027-studio-project-hub/spec.md](file:///Volumes/Sandbox/SiteSpec/specs/027-studio-project-hub/spec.md)

**Input**: Feature specification from `/specs/027-studio-project-hub/spec.md`

## Summary

This feature transforms SiteSpec Studio from a static discovery wizard into a unified, zero-terminal **Project Hub & Workspace Orchestrator**. Users can launch, monitor, and terminate their Astro frontend and Payload CMS backend processes with a single click in the browser, view responsive split-screen live previews, jump directly into Payload CMS `/admin`, leverage standardized `CLAUDE.md`/`AGENTS.md` instructions for AI agents, and submit natural language prompts in Studio to refine `sitespec.yaml`.

## Technical Context

**Language/Version**: TypeScript 5.5+ / Node.js 20+ (ESM modules)

**Primary Dependencies**: Built-in `node:http`, `node:child_process`, `node:net`, `@sitespec/core`, `@sitespec/change-planner`

**Storage**: Local files (`sitespec.yaml`, `package.json`, `CLAUDE.md`, `AGENTS.md`)

**Testing**: Vitest (`vitest run tests/studio/...`)

**Target Platform**: macOS, Linux, Windows (cross-platform child process management)

**Project Type**: CLI tool & local web service (`sitespec studio`)

**Performance Goals**: Server startup within 3s, graceful teardown within 2s, zero zombie processes.

**Constraints**: Sandbox-safe execution, no external npm daemon or Turborepo dependencies required.

## Constitution Check

| Principle | Assessment | Status |
| :--- | :--- | :--- |
| **I. The Specification Is The Product** | Studio acts as a viewer and orchestrator around `sitespec.yaml`; all mutations update the canonical YAML. | PASS |
| **II. Specification First** | `CLAUDE.md` and `AGENTS.md` strictly enforce editing the spec first before generating source code. | PASS |
| **III. Single Source Of Truth** | Orchestrator operates directly on the project's root `sitespec.yaml` and generated `apps/`. | PASS |
| **VI. Deterministic Generation** | Server orchestrator launches deterministic Astro & Next.js builds. | PASS |
| **XI. Separation Of Concerns** | Process orchestrator logic is isolated in a modular service (`src/studio/process-orchestrator.ts`). | PASS |
| **XIV. Automation With Human Oversight** | AI refinements produce reviewable proposals in Studio before writing to disk. | PASS |

## Project Structure

### Documentation (this feature)

```text
specs/027-studio-project-hub/
├── spec.md              # Feature specification
├── plan.md              # This implementation plan
├── research.md          # Technical research & process execution findings
├── data-model.md        # Data entities for orchestrator and studio state
├── quickstart.md        # User workflow guide
└── contracts/
    └── orchestrator-api.md # HTTP endpoints contract
```

### Source Code Changes

```text
src/
├── cli/
│   ├── sitespec.ts             # Update studio CLI flags (--dir <workspace>)
│   └── spin-orchestrator.ts    # Emit CLAUDE.md & AGENTS.md on project spin
├── studio/
│   ├── index.ts                # Export orchestrator types
│   ├── process-orchestrator.ts # Core Node child process lifecycle manager
│   ├── server.ts               # HTTP endpoints (/api/orchestrator/*, /api/refine/*)
│   └── ui/                     # Studio Project Hub HTML/CSS/JS (embedded)
tests/
├── studio/
│   ├── process-orchestrator.test.ts # Unit & lifecycle tests for dev server manager
│   └── studio-server.test.ts        # HTTP API tests for /api/orchestrator
└── e2e/
    └── studio-hub.test.ts           # End-to-end integration test
```

## Implementation Phases

### Phase 0: Foundations & Process Orchestrator (`src/studio/process-orchestrator.ts`)
- Implement `ProcessOrchestrator` singleton to manage child processes for `apps/web` and `apps/cms`.
- Handle graceful teardown (`SIGTERM` + fallback `SIGKILL` on process group).
- Capture and buffer stdout/stderr lines for UI streaming.
- Attach cleanup hooks on `process.on('SIGINT')` and `process.on('exit')`.

### Phase 1: Agent Blueprint Scaffolding (`CLAUDE.md` & `AGENTS.md`)
- Update `src/cli/spin-orchestrator.ts` to generate `CLAUDE.md` and `AGENTS.md` at workspace root.
- Ensure instructions teach AI models to edit `sitespec.yaml` first, explain monorepo structure, and document build commands.

### Phase 2: Studio Backend HTTP API Expansion (`src/studio/server.ts`)
- Add CLI flag `--dir <path>` to `sitespec studio` to load an existing project directory.
- Implement `/api/orchestrator/status`, `/api/orchestrator/start`, `/api/orchestrator/stop`.
- Implement `/api/refine` using `@sitespec/change-planner`.

### Phase 3: Studio Project Hub Frontend UI
- Add Project Hub header with server pills (Web status, CMS status).
- One-click actions: "Start Servers", "Stop Servers", "Open CMS Admin", "Open Web".
- Responsive device simulator viewport (Desktop, Tablet, Mobile) with live iframe.
- AI Refinement bar with diff preview.

### Phase 4: Verification & Automated Tests
- Unit test process startup/shutdown, port conflict handling, and exit cleanup.
- Test `CLAUDE.md` and `AGENTS.md` generation on workspace spin.
- Verify full manual testing without terminal commands.
