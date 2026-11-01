---
description: "Task list for SiteSpec Unified CLI v1 implementation"
---

# Tasks: SiteSpec Unified CLI v1

**Input**: Design documents from `/specs/013-sitespec-cli-v1/` (`spec.md`, `plan.md`, `research.md`, `data-model.md`, `contracts/cli-contract.md`, `quickstart.md`)

**Prerequisites**: All engine packages available in monorepo (`@sitespec/business-discovery`, `@sitespec/information-architecture`, `@sitespec/content-model`, `@sitespec/design-system`, `@sitespec/sitespec-generator`, `@sitespec/core`, `@sitespec/astro-generator`, `@sitespec/wordpress-adapter`, `@sitespec/build-pipeline`, `@sitespec/deployment-adapter`, `@sitespec/cloudflare-adapter`).

**Architectural Doctrine**:
- **Do Not Build Commands First**: Build the Workflow / Orchestration Engine first.
- The CLI is strictly a thin orchestration layer delegating to reusable workflow services.
- Business logic is strictly prohibited inside CLI commands.
- Future interfaces (CLI, TUI, Dashboard, API) must reuse this exact workflow engine.
- Artefacts remain first-class and versionable on disk (`business-profile.yaml`, `architecture-blueprint.yaml`, `content-model.yaml`, `design-system.yaml`, `site.spec.yaml`).
- SiteSpec remains the canonical single source of truth before generation.

## Format: `[ID] [P?] [Story?] Description`

- **[P]**: Can run in parallel (different files, no conflicting dependencies)
- **[Story]**: Associated User Story from `spec.md` (`US1`: End-to-End `sitespec run`, `US2`: Step-by-Step Pipeline Commands, `US3`: Generation/Build/Deploy, `US4`: Review & Approval)
- Include exact file paths in descriptions

---

## Phase 1: Setup (Package Topology & Core CLI Foundation)

**Purpose**: Initialize monorepo packages, build configurations, and CLI executable entrypoint.

- [x] T001 Create `packages/cli` directory structure, `package.json`, and TypeScript configuration in `packages/cli/tsconfig.json`
- [x] T002 [P] Create `packages/cli-orchestration` directory structure and `package.json` in `packages/cli-orchestration/package.json`
- [x] T003 [P] Create `packages/cli-commands` directory structure and `package.json` in `packages/cli-commands/package.json`
- [x] T004 [P] Create `packages/cli-review` directory structure and `package.json` in `packages/cli-review/package.json`
- [x] T005 [P] Implement structured logger with `--verbose`, `--quiet`, and `--json` support in `packages/cli/src/utils/logger.ts`
- [x] T006 Implement CLI command framework and global argument parsing using Commander in `packages/cli/src/cli.ts`
- [x] T007 Configure binary executable entrypoint script with shebang and exit code traps in `packages/cli/bin/sitespec.ts`

---

## Phase 2: Foundational (Project Workspace & Workflow Engine)

**Purpose**: Core workspace management, artefact registry, and central workflow engine that MUST be complete before ANY command or user story is wired up.

**⚠️ CRITICAL**: No CLI command implementations begin until this foundational engine is established.

- [x] T008 Implement Project Configuration Loader and schema validation for `sitespec.config.yaml` in `packages/cli-orchestration/src/config/config-loader.ts`
- [x] T009 [P] Implement Project Workspace Loader & Artefact Path Resolver (`business-profile.yaml`, `architecture-blueprint.yaml`, `content-model.yaml`, `design-system.yaml`, `site.spec.yaml`, `generated/`, `dist/`) in `packages/cli-orchestration/src/workspace/workspace-manager.ts`
- [x] T010 [P] Implement Artefact Metadata & File Persistence Manager in `packages/cli-orchestration/src/workspace/artefact-registry.ts`
- [x] T011 Implement Execution Context state tracker (`ExecutionContext`, `StageExecutionRecord`) in `packages/cli-orchestration/src/workflow/execution-context.ts`
- [x] T012 Implement Workflow Step Runner & Error Recovery state machine in `packages/cli-orchestration/src/workflow/stage-runner.ts`
- [x] T013 Implement core `WorkflowEngine` class defining stage lifecycle orchestration methods (`runDiscovery`, `runArchitecture`, `runContent`, `runDesign`, `runSynthesize`, `runValidation`, `runGeneration`) in `packages/cli-orchestration/src/workflow/workflow-engine.ts`
- [x] T014 Implement Discovery Workflow Step wrapping `@sitespec/business-discovery` in `packages/cli-orchestration/src/stages/discovery-stage.ts`
- [x] T015 [P] Implement Architecture Workflow Step wrapping `@sitespec/information-architecture` in `packages/cli-orchestration/src/stages/architecture-stage.ts`
- [x] T016 [P] Implement Content Workflow Step wrapping `@sitespec/content-model` in `packages/cli-orchestration/src/stages/content-stage.ts`
- [x] T017 [P] Implement Design Workflow Step wrapping `@sitespec/design-system` in `packages/cli-orchestration/src/stages/design-stage.ts`
- [x] T018 Implement Synthesis Workflow Step wrapping `@sitespec/sitespec-generator` in `packages/cli-orchestration/src/stages/synthesis-stage.ts`
- [x] T019 Implement Validation Workflow Step wrapping `@sitespec/core` validator in `packages/cli-orchestration/src/stages/validation-stage.ts`
- [x] T020 Implement Generation Workflow Step wrapping `@sitespec/astro-generator` and `@sitespec/wordpress-adapter` in `packages/cli-orchestration/src/stages/generation-stage.ts`
- [x] T021 Export public Workflow API and orchestrator types in `packages/cli-orchestration/src/index.ts`

**Checkpoint**: Foundation ready — `WorkflowEngine` can programmatically run any or all stages on a workspace. Command layers can now be built as thin wrappers.

---

## Phase 3: User Story 1 - End-to-End Autonomous Pipeline Execution via `sitespec run` (Priority: P1) 🎯 MVP

**Goal**: Deliver the primary flagship demonstration capability where running `sitespec run --input business.md` autonomously executes Discovery -> Architecture -> Content -> Design -> SiteSpec -> Validation -> Generation, producing all five YAML artefacts and compiled target website.

**Independent Test**: Execute `sitespec run --input business.md --target astro` in an empty directory; verify that all 5 YAML files are written, `site.spec.yaml` is validated, and working Astro code is generated in `generated/astro/`.

### Implementation for User Story 1

- [x] T022 [US1] Implement pipeline orchestrator chaining all workflow stages sequentially with progress tracking in `packages/cli-orchestration/src/orchestrator/run-pipeline.ts`
- [x] T023 [US1] Add stage skipping and resume capabilities (`--from <stage>`) to pipeline orchestrator in `packages/cli-orchestration/src/orchestrator/run-pipeline.ts`
- [x] T024 [US1] Implement thin CLI command handler `sitespec run` wiring CLI flags (`--input`, `--target`, `--build`, `--approve`, `--from`) to `runPipeline()` in `packages/cli-commands/src/run.ts`
- [x] T025 [US1] Register `run` command in main CLI router in `packages/cli/src/cli.ts`
- [x] T026 [US1] Add end-to-end integration test executing `sitespec run` with fixture `business.md` in `packages/cli/tests/e2e/run-command.test.ts`

**Checkpoint**: 🎯 MVP Complete! `sitespec run business.md` produces all artefacts, validates `site.spec.yaml`, and compiles the generated Astro website.

---

## Phase 4: User Story 2 - Granular Step-by-Step Pipeline & Project Management (Priority: P1)

**Goal**: Provide individual, granular lifecycle commands (`init`, `discover`, `architecture`, `content`, `design`, `synthesize`, `validate`) as thin wrappers around the `WorkflowEngine` so users can inspect, modify, and version each YAML artefact step-by-step.

**Independent Test**: Run `sitespec init my-site`, followed sequentially by `sitespec discover`, `sitespec architecture`, `sitespec content`, `sitespec design`, `sitespec synthesize`, and `sitespec validate`, verifying each step produces its respective valid YAML artefact.

### Implementation for User Story 2

- [x] T027 [US2] Implement `sitespec init <project-name>` scaffolding command creating standard project layout and `sitespec.config.yaml` in `packages/cli-commands/src/init.ts`
- [x] T028 [P] [US2] Implement thin `sitespec discover` command delegating to `workflow.runDiscovery()` in `packages/cli-commands/src/discover.ts`
- [x] T029 [P] [US2] Implement thin `sitespec architecture` command delegating to `workflow.runArchitecture()` in `packages/cli-commands/src/architecture.ts`
- [x] T030 [P] [US2] Implement thin `sitespec content` command delegating to `workflow.runContent()` in `packages/cli-commands/src/content.ts`
- [x] T031 [P] [US2] Implement thin `sitespec design` command delegating to `workflow.runDesign()` in `packages/cli-commands/src/design.ts`
- [x] T032 [US2] Implement thin `sitespec synthesize` command delegating to `workflow.runSynthesize()` in `packages/cli-commands/src/synthesize.ts`
- [x] T033 [US2] Implement thin `sitespec validate [path]` command delegating to `workflow.runValidation()` in `packages/cli-commands/src/validate.ts`
- [x] T034 [US2] Register `init`, `discover`, `architecture`, `content`, `design`, `synthesize`, `validate` commands in `packages/cli/src/cli.ts`
- [x] T035 [US2] Add integration test verifying step-by-step sequential command execution in `packages/cli/tests/integration/step-by-step.test.ts`

**Checkpoint**: Granular step-by-step workflow is completely functional and each artefact can be produced, modified, and validated independently.

---

## Phase 5: User Story 3 - Code Generation, Build, and Deployment Execution (Priority: P2)

**Goal**: Expose code compilation, verification, and deployment commands (`generate`, `build`, `deploy`) as thin wrappers over platform generator, build pipeline, and cloud deployment adapters.

**Independent Test**: Run `sitespec generate --target astro`, `sitespec build`, and `sitespec deploy --dry-run` against a valid `site.spec.yaml`; verify emitted files, build checksums, and deployment readiness.

### Implementation for User Story 3

- [x] T036 [US3] Implement thin `sitespec generate` command wrapping `workflow.runGeneration()` supporting `--target <astro|wordpress>`, `--out-dir`, and `--clean` in `packages/cli-commands/src/generate.ts`
- [x] T037 [US3] Implement thin `sitespec build` command delegating to `@sitespec/build-pipeline` `BuildOrchestrator` in `packages/cli-commands/src/build.ts`
- [x] T038 [US3] Implement thin `sitespec deploy` command delegating to `@sitespec/deployment-adapter` and `@sitespec/cloudflare-adapter` supporting `--provider`, `--dir`, and `--dry-run` in `packages/cli-commands/src/deploy.ts`
- [x] T039 [US3] Wire `--build` flag in `sitespec run` to automatically trigger `build` stage upon successful generation in `packages/cli-orchestration/src/orchestrator/run-pipeline.ts`
- [x] T040 [US3] Register `generate`, `build`, and `deploy` commands in `packages/cli/src/cli.ts`
- [x] T041 [US3] Add integration tests for `generate`, `build`, and `deploy` command execution in `packages/cli/tests/integration/generation-build-deploy.test.ts`

**Checkpoint**: Code generation, packaging, and deployment are fully integrated into CLI workflow.

---

## Phase 6: User Story 4 - Human Review, Inspection, and Approval Gates (Priority: P3)

**Goal**: Implement formatted terminal review renderers for human inspection of blueprint artefacts and interactive review/approve gates.

**Independent Test**: Run `sitespec review architecture` to view terminal tree and journey layouts; execute `sitespec design --review` to test interactive prompt gating before artefact persistence.

### Implementation for User Story 4

- [x] T042 [P] [US4] Implement terminal summary renderer for Business Profile in `packages/cli-review/src/renderers/business-renderer.ts`
- [x] T043 [P] [US4] Implement terminal sitemap tree and navigation hierarchy renderer for Architecture Blueprint in `packages/cli-review/src/renderers/architecture-renderer.ts`
- [x] T044 [P] [US4] Implement terminal schema and relationship table renderer for Content Model in `packages/cli-review/src/renderers/content-renderer.ts`
- [x] T045 [P] [US4] Implement terminal color palette and typography token renderer for Design System in `packages/cli-review/src/renderers/design-renderer.ts`
- [x] T046 [P] [US4] Implement terminal specification overview renderer for `site.spec.yaml` in `packages/cli-review/src/renderers/spec-renderer.ts`
- [x] T047 [US4] Implement interactive review prompt and approval signing helper in `packages/cli-review/src/prompt.ts`
- [x] T048 [US4] Implement `sitespec review <artefact>` command in `packages/cli-commands/src/review.ts`
- [x] T049 [US4] Connect `--review` and `--approve [name]` flags across all generative workflow steps in `packages/cli-orchestration/src/workflow/workflow-engine.ts`
- [x] T050 [US4] Register `review` command in `packages/cli/src/cli.ts`
- [x] T051 [US4] Add unit tests for review formatters and approval signing in `packages/cli-review/tests/review-renderers.test.ts`

**Checkpoint**: Full reviewability and human-in-the-loop oversight is active and verifiable from the terminal.

---

## Phase 7: Polish & Cross-Cutting Concerns

**Purpose**: Documentation, developer experience, and monorepo linking.

- [x] T052 Link CLI binary in root `package.json` `"bin"` field to `packages/cli/bin/sitespec.js`
- [x] T053 [P] Add root CLI documentation and command reference guide in `docs/cli-reference.md`
- [x] T054 [P] Validate all scenarios in `specs/013-sitespec-cli-v1/quickstart.md`
- [x] T055 Run full monorepo build and verify test suite pass across all packages (`npm run build && npm test`)

---

## Dependencies & Execution Order

### Phase Dependencies
- **Phase 1 (Setup)**: No dependencies — establishes monorepo CLI packages and binary entry.
- **Phase 2 (Foundational)**: Depends on Phase 1 — **BLOCKS all commands and user stories**. Establishes `WorkflowEngine`, workspace loader, and stage runner.
- **Phase 3 (User Story 1 - `sitespec run`)**: Depends on Phase 2 — MVP demonstration of end-to-end pipeline.
- **Phase 4 (User Story 2 - Step-by-Step Commands)**: Depends on Phase 2 — Exposes individual commands as thin wrappers over `WorkflowEngine`.
- **Phase 5 (User Story 3 - Generate/Build/Deploy)**: Depends on Phase 2 & 4 — Wires generation, build, and deploy.
- **Phase 6 (User Story 4 - Review & Approval)**: Depends on Phase 2 & 4 — Terminal inspection formatters and review prompts.
- **Phase 7 (Polish)**: Depends on completion of stories.

### Parallel Opportunities
- In Phase 1: T002, T003, T004, T005 can run in parallel.
- In Phase 2: T009, T010 can run in parallel. T015, T016, T017 (stage runner wrappers) can run in parallel once T013 is outlined.
- In Phase 4: T028, T029, T030, T031 (thin command wrappers) can run in parallel.
- In Phase 6: T042, T043, T044, T045, T046 (terminal formatters) can run in parallel.

---

## Implementation Strategy: MVP First

1. **Foundational Engine First**: Build `WorkflowEngine` and stage runners in `packages/cli-orchestration` first. Do NOT write command parsing logic with embedded business logic.
2. **Execute Flagship MVP (`sitespec run`)**: Wire `sitespec run business.md` directly through the `WorkflowEngine`.
3. **Verify Demo Milestone**:
   ```bash
   sitespec run business.md --target astro
   ```
   Confirm it produces:
   - `business-profile.yaml`
   - `architecture-blueprint.yaml`
   - `content-model.yaml`
   - `design-system.yaml`
   - `site.spec.yaml`
   - Validated Astro site in `generated/astro`
4. **Expose Granular Commands**: Wrap individual workflow methods with `sitespec discover`, `sitespec architecture`, `sitespec content`, `sitespec design`, `sitespec synthesize`, `sitespec validate`.
5. **Add Review & Deploy**: Add formatted review displays and deployment adapters.

