# Tasks: Build & Deployment Pipeline v1

**Input**: Design documents from `specs/007-build-deploy-pipeline/` (spec.md, plan.md, research.md, data-model.md, contracts/, quickstart.md)

**Prerequisites**: plan.md, spec.md, data-model.md, contracts/

**Tests**: Included as contract, unit, integration, and golden verification tests per the testing strategy in plan.md.

**Organization**: Tasks are grouped by user story to enable independent implementation, testing, and delivery.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: Can run in parallel (different files, no dependencies)
- **[Story]**: Which user story this task belongs to (e.g. US1, US2, US3, US4)
- Exact file paths included in all descriptions

---

## Phase 1: Setup (Package Scaffolding & Shared Types)

**Purpose**: Monorepo package initialization and foundational type schemas

- [X] T001 Initialize package directory and `package.json` for `@sitespec/deployment-adapter` in `packages/deployment-adapter/package.json`
- [X] T002 [P] Initialize package directory and `package.json` for `@sitespec/build-pipeline` in `packages/build-pipeline/package.json`
- [X] T003 [P] Configure TypeScript configs `tsconfig.json` in `packages/deployment-adapter/tsconfig.json` and `packages/build-pipeline/tsconfig.json`
- [X] T004 [P] Define pipeline core domain types and Zod schemas (`EnvironmentTier`, `PipelineConfig`, `StageResult`, `StageDiagnostic`, `PipelineExecutionResult`) in `packages/build-pipeline/src/types.ts`
- [X] T005 [P] Define deployment contract interfaces (`DeploymentAdapter`, `DeploymentInput`, `DeploymentResult`, `DeploymentAdapterRegistry`) in `packages/deployment-adapter/src/types.ts`

---

## Phase 2: Foundational (Blocking Prerequisites)

**Purpose**: Core orchestration infrastructure, environment loading, and deployment registry

**⚠️ CRITICAL**: Must complete before user stories can begin execution

- [X] T006 Implement deployment adapter registry in `packages/deployment-adapter/src/registry.ts` and export entrypoints in `packages/deployment-adapter/src/index.ts`
- [X] T007 [P] Unit tests for deployment adapter registry in `packages/deployment-adapter/test/registry.test.ts`
- [X] T008 Implement environment config loader and validator (`EnvironmentConfig` with Zod schema) in `packages/build-pipeline/src/environment/env-loader.ts`
- [X] T009 [P] Unit tests for environment configuration loading and secrets isolation in `packages/build-pipeline/test/env-loader.test.ts`
- [X] T010 Implement stage lifecycle runner and duration/diagnostic tracker in `packages/build-pipeline/src/orchestrator/stage-runner.ts`

**Checkpoint**: Foundation ready — user story implementation can begin.

---

## Phase 3: User Story 1 - Deterministic End-to-End Build and Verification (Priority: P1) 🎯 MVP (Part 1)

**Goal**: Coordinate Validation Engine, WordPress Adapter, ACF Adapter, WPGraphQL Adapter, Astro Generator, and automated build verification in strict dependency order, fast-failing on invalid inputs or build errors.

**Independent Test**: Execute pipeline runner against a reference SiteSpec fixture. All generators run in sequence and automated build verifications pass without throwing unhandled exceptions.

### Tests for User Story 1

- [X] T011 [P] [US1] Unit and integration tests for Validation stage fast-fail behavior in `packages/build-pipeline/test/stages/validate-stage.test.ts`
- [X] T012 [P] [US1] Unit and integration tests for CMS generator sequencing in `packages/build-pipeline/test/stages/generate-cms-stage.test.ts`
- [X] T013 [P] [US1] Unit and integration tests for Astro generator execution in `packages/build-pipeline/test/stages/generate-astro-stage.test.ts`
- [X] T014 [P] [US1] Unit and integration tests for Build Verifier in `packages/build-pipeline/test/verification/build-verifier.test.ts`

### Implementation for User Story 1

- [X] T015 [US1] Implement Stage 1: Validation Engine wrapper using `@sitespec/core` in `packages/build-pipeline/src/stages/validate-stage.ts`
- [X] T016 [US1] Implement Stage 2: CMS Generation orchestrating `@sitespec/wordpress-adapter`, `@sitespec/acf-adapter`, and `@sitespec/wpgraphql-adapter` in `packages/build-pipeline/src/stages/generate-cms-stage.ts`
- [X] T017 [US1] Implement Stage 3: Frontend Generation invoking `@sitespec/astro-generator` in `packages/build-pipeline/src/stages/generate-astro-stage.ts`
- [X] T018 [US1] Implement Astro build verifier (verifying static compilation and asset emission) in `packages/build-pipeline/src/verification/astro-verifier.ts`
- [X] T019 [US1] Implement GraphQL exposure contract verifier (checking Astro queries against WPGraphQL schema) in `packages/build-pipeline/src/verification/graphql-verifier.ts`
- [X] T020 [US1] Implement Stage 4: Build Verification stage coordinating all verifiers and producing `VerificationReport` in `packages/build-pipeline/src/stages/verify-stage.ts`
- [X] T021 [US1] Assemble core orchestrator engine connecting Stages 1 through 4 in `packages/build-pipeline/src/orchestrator.ts`

**Checkpoint**: At this point, the pipeline can validate, generate the full stack, and verify builds in strict dependency order with automated diagnostics.

---

## Phase 4: User Story 2 - Environment Configuration and Deployable Artifact Packaging (Priority: P2) 🎯 MVP (Part 2: Complete Deployable Bundle)

**Goal**: Bundle verified outputs into reproducible, self-contained `.sitespec-pkg` packages containing immutable SiteSpec snapshots, manifest metadata with SHA-256 hashes, CMS artifacts, compiled frontend assets, and verification reports.

**Independent Test**: Generate a package from a test fixture and verify `.sitespec-pkg/manifest.json` contains accurate provenance hashes, version numbers, and passes checksum verification.

### Tests for User Story 2

- [X] T022 [P] [US2] Unit tests for artifact packager and checksum generator in `packages/build-pipeline/test/packaging/packager.test.ts`
- [X] T023 [P] [US2] Integration test verifying reproducible `.sitespec-pkg` creation and manifest verification in `packages/build-pipeline/test/packaging/package-e2e.test.ts`

### Implementation for User Story 2

- [X] T024 [US2] Implement SHA-256 file and tree hashing utilities in `packages/build-pipeline/src/packaging/checksum.ts`
- [X] T025 [US2] Implement Stage 5: Artifact Packager assembling `.sitespec-pkg`, writing `sitespec.snapshot.json`, `manifest.json`, and copying CMS/frontend distributions in `packages/build-pipeline/src/stages/package-stage.ts`
- [X] T026 [US2] Integrate packaging stage into `packages/build-pipeline/src/orchestrator.ts` supporting `--skip-deploy` for the pre-deployment MVP milestone
- [X] T027 [US2] Create CLI interface for pipeline orchestration (`sitespec-pipeline build`, `sitespec-pipeline verify`) in `packages/build-pipeline/src/cli.ts`
- [X] T028 [US2] Export programmatic public API in `packages/build-pipeline/src/index.ts`

**Checkpoint**: 🎯 **MVP Milestone Complete**! The pipeline can now run `SiteSpec → Validate → Generate All → Build Verification → Produce .sitespec-pkg` completely locally and deterministically.

---

## Phase 5: User Story 3 - Pluggable Deployment via Cloudflare Pages Adapter (Priority: P3)

**Goal**: Provide a pluggable deployment abstraction and a concrete Cloudflare Pages adapter that deploys verified `.sitespec-pkg` bundles in both dry-run and live modes without leaking cloud details into SiteSpec.

**Independent Test**: Execute deployment adapter against a packaged bundle in dry-run mode (confirming credential and payload validation) and live mode with mocked/real API tokens.

### Tests for User Story 3

- [X] T029 [P] [US3] Unit and contract tests for Cloudflare Pages adapter in `packages/cloudflare-adapter/test/cloudflare-adapter.test.ts`
- [X] T030 [P] [US3] Integration test for Deploy stage execution in `packages/build-pipeline/test/stages/deploy-stage.test.ts`

### Implementation for User Story 3

- [X] T031 [US3] Initialize package scaffolding for `@sitespec/cloudflare-adapter` in `packages/cloudflare-adapter/package.json` and `packages/cloudflare-adapter/tsconfig.json`
- [X] T032 [US3] Implement Cloudflare Pages deployment adapter (`validateConfig`, `deploy` supporting Direct Upload and dry-run) in `packages/cloudflare-adapter/src/cloudflare-adapter.ts` and entrypoint in `packages/cloudflare-adapter/src/index.ts`
- [X] T033 [US3] Implement Stage 6: Deployment Stage in `packages/build-pipeline/src/stages/deploy-stage.ts`
- [X] T034 [US3] Register Cloudflare adapter in orchestrator and wire `sitespec-pipeline run --deploy cloudflare-pages` CLI command in `packages/build-pipeline/src/cli.ts`

**Checkpoint**: At this point, the verified site package can be deployed directly to Cloudflare Pages through the pluggable adapter.

---

## Phase 6: User Story 4 - Predictable Regeneration and Incremental Builds (Priority: P4)

**Goal**: Support clean rebuilds and cached incremental builds based on SiteSpec content hashing, ensuring SiteSpec remains the sole source of truth and repeated builds produce identical results.

**Independent Test**: Trigger back-to-back rebuilds on identical and modified specifications, asserting that unchanged specs skip redundant work while modified specs recompile cleanly.

### Tests for User Story 4

- [X] T035 [P] [US4] Integration tests for clean rebuild vs cached rebuild behavior in `packages/build-pipeline/test/orchestrator/regeneration.test.ts`
- [X] T036 [P] [US4] Golden snapshot test verifying byte-for-byte and structural determinism in `packages/build-pipeline/test/orchestrator/deterministic-build.test.ts`

### Implementation for User Story 4

- [X] T037 [US4] Implement specification content hashing and change detector in `packages/build-pipeline/src/orchestrator/cache-manager.ts`
- [X] T038 [US4] Implement clean rebuild workspace wiper in `packages/build-pipeline/src/orchestrator/cleaner.ts`
- [X] T039 [US4] Integrate caching and clean rebuild flags (`--clean`) into `packages/build-pipeline/src/orchestrator.ts`

**Checkpoint**: Full rebuild and incremental regeneration workflows operate deterministically.

---

## Phase 7: Polish & Cross-Cutting Concerns

**Purpose**: End-to-end quickstart validation, documentation, and golden reference testing

- [X] T040 [P] Add root package workspace references and build scripts in root `package.json`
- [X] T041 [P] Validate pipeline execution against Quickstart Guide (`specs/007-build-deploy-pipeline/quickstart.md`)
- [X] T042 [P] Create reference fixtures for end-to-end pipeline validation in `packages/build-pipeline/test/fixtures/`
- [X] T043 Update README documentation with architecture diagram and CLI usage in `packages/build-pipeline/README.md` and `packages/deployment-adapter/README.md`

---

## Dependencies & Execution Order

### Phase Dependencies

- **Setup (Phase 1)**: Independent, can begin immediately.
- **Foundational (Phase 2)**: Depends on Phase 1 completion — blocks all user stories.
- **User Story 1 (Phase 3)**: Depends on Phase 2 completion.
- **User Story 2 (Phase 4 - MVP Bundle)**: Depends on Phase 3 (needs generated outputs to package).
- **User Story 3 (Phase 5 - Cloudflare Deployment)**: Depends on Phase 4 (requires verified package).
- **User Story 4 (Phase 6 - Regeneration & Caching)**: Depends on Phase 4.
- **Polish (Phase 7)**: Depends on completion of all prior phases.

### Parallel Opportunities

- Within Phase 1: T002, T003, T004, T005 can run in parallel.
- Within Phase 2: T007, T009 can run in parallel.
- Within Phase 3: T011, T012, T013, T014 test tasks can run in parallel.
- Within Phase 4: T022, T023 can run in parallel.
- Within Phase 5: T029, T030 can run in parallel.
- Within Phase 7: T040, T041, T042, T043 can run in parallel.
