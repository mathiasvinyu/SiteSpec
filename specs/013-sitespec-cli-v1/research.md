# Research: SiteSpec Unified CLI v1 Architecture & Orchestration

## Context & Objectives
SiteSpec CLI v1 serves as the unified reference implementation for the entire platform workflow:
`Business Discovery -> Architecture -> Content -> Design -> SiteSpec -> Generation -> Deployment`.
All underlying core engines and adapters are already implemented across monorepo packages. The CLI's objective is to provide an orchestration layer that maintains first-class portable artefacts, enforces human approval gates, strictly upholds the canonical SiteSpec as the source of truth, and supports both granular and single-command (`sitespec run`) execution.

---

## Decision 1: Monorepo Package Topology & CLI Structure
- **Decision**: Introduce modular CLI packages under `packages/`:
  - `packages/cli`: Main entrypoint binary (`sitespec`), argument parsing, global flags (`--verbose`, `--quiet`, `--json`, `--cwd`), top-level routing, and exit code handling.
  - `packages/cli-commands`: Encapsulates command definitions, options handling, input validation, and execution handlers for each lifecycle command (`init`, `discover`, `architecture`, `content`, `design`, `synthesize`, `validate`, `generate`, `build`, `deploy`).
  - `packages/cli-orchestration`: Pipeline coordinator responsible for `sitespec run` and multi-stage execution, pipeline state tracking, stage dependency resolution, artifact emission, and resume/rollback management.
  - `packages/cli-review`: Formatted CLI inspection and review renderers for blueprint artefacts and diff summaries (`sitespec review`, `--review` interactive approval gates).
- **Rationale**: Keeps the CLI entrypoint lean, prevents monolithic command files, and cleanly decouples command definition from terminal rendering and pipeline orchestration. This directly facilitates future TUI or web studio integrations without re-architecting command logic.
- **Alternatives Considered**: 
  - *Single monolithic `packages/cli`*: Rejected because coupling terminal review formatting and pipeline state machine directly to the CLI entrypoint violates separation of concerns.

---

## Decision 2: Command & Argument Parser Framework
- **Decision**: Use a typed, robust CLI parser pattern consistent with Node.js ESM (utilizing standard `commander` or native modular subcommands via `commander` / lightweight parser) with clear help text, POSIX flag conventions, and structured exit codes (0 = Success, 1 = Validation/User Error, 2 = Fatal/System Error).
- **Rationale**: `commander` is the industry standard in Node.js TypeScript ecosystems, supports nested subcommands, automated `--help`, typed option coercions, and command lifecycle hooks.
- **Alternatives Considered**: 
  - *Custom naive argument parsing (`process.argv`)*: Already done in the basic prototype in `@sitespec/core`, but becomes unmaintainable as subcommands, flags, and review options expand.

---

## Decision 3: First-Class Artefact Contracts & Workspace Layout
- **Decision**: Define a standardized Project Workspace contract:
  ```text
  my-site-project/
  ├── sitespec.config.yaml       # Project configuration (targets, adapters, provider settings)
  ├── business-profile.yaml      # Produced by `sitespec discover`
  ├── architecture-blueprint.yaml# Produced by `sitespec architecture`
  ├── content-model.yaml         # Produced by `sitespec content`
  ├── design-system.yaml         # Produced by `sitespec design`
  ├── site.spec.yaml             # Produced by `sitespec synthesize` (Canonical)
  ├── generated/                 # Target source code (e.g. generated/astro, generated/wordpress)
  └── dist/                      # Packaged build and deployment bundles
  ```
- **Rationale**: Every stage consumes explicit upstream YAML artefacts and emits its own explicit YAML artefact. No hidden memory-only passes. Users can inspect, edit, or commit each file independently.
- **Alternatives Considered**:
  - *Storing blueprints in hidden `.sitespec/` directory*: Rejected because Constitution Principle I & II state that artefacts are first-class, versionable products that stakeholders should directly inspect and commit.

---

## Decision 4: Orchestration State & Recovery for `sitespec run`
- **Decision**: The `sitespec run` pipeline coordinator executes an observable sequential stage runner:
  1. Discovery Stage: checks for `business-profile.yaml` or extracts from `--input <file>`
  2. Architecture Stage: loads `business-profile.yaml`, produces `architecture-blueprint.yaml`
  3. Content Stage: loads `business-profile.yaml` + `architecture-blueprint.yaml`, produces `content-model.yaml`
  4. Design Stage: loads business, architecture, content blueprints, produces `design-system.yaml`
  5. Synthesis Stage: invokes `@sitespec/sitespec-generator` to assemble canonical `site.spec.yaml`
  6. Validation Stage: runs `@sitespec/core` validator (syntactic + semantic + referential)
  7. Generation Stage: compiles target adapter (Astro / WordPress) into `generated/`
  8. Build/Package Stage (optional flag `--build`): runs `@sitespec/build-pipeline`
- **Rationale**: Allows users to resume from intermediate stages (if an artefact already exists and `--clean` is not set, or with `--from <stage>`). Provides clear terminal progress logging and halts immediately if validation or invariant checks fail.
- **Alternatives Considered**:
  - *Scripting shell commands together*: Brittle, non-portable across operating systems, lacks structured error reporting and state introspection.

---

## Decision 5: Review & Approval Workflow Integration
- **Decision**: 
  - Every generative command accepts `--review` (which renders a structured summary and prompts `Approve this artefact? [y/N]`) and `--approve [name]` (which auto-records approval metadata without prompting).
  - `sitespec review <artefact>` provides read-only inspection rendering for `business-profile`, `architecture`, `content`, `design`, or `spec`.
  - In CI/CD or non-interactive shells (`!process.stdout.isTTY`), interactive prompts fail-safe unless `--approve` or `--non-interactive` is supplied.
- **Rationale**: Satisfies Constitution Principle VII (Human Review Before Generation) and Principle XIV (Automation With Human Oversight).

---

## Decision 6: Testing Strategy
- **Decision**: 
  - Unit tests for command parsing, option validation, and renderer formatting using Vitest.
  - End-to-end integration tests using in-memory / temporary directories executing the CLI commands against reference inputs (`business.md`).
  - Golden artefact assertions verifying that running commands produces the exact expected YAML schemas and valid Astro/WP bundles.

