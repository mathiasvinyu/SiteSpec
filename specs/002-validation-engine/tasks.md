# Tasks: SiteSpec Validation Engine v1

**Input**: Design documents from `specs/002-validation-engine/` (spec.md, plan.md, research.md, data-model.md, contracts/, quickstart.md)

**Prerequisites**: TypeScript 5.5+, Node.js >= 20.0.0, npm/vitest test harness

**Organization**: Tasks are grouped by user story (P1 Gatekeeper & Pipeline, P2 Developer CLI & Diagnostics, P3 Version Management & Governance) to enable incremental delivery and independent verification.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: Can run in parallel (different files, no dependencies)
- **[Story]**: Which user story this task belongs to (`[US1]`, `[US2]`, `[US3]`)
- Exact file paths are provided for every task.

---

## Phase 1: Setup (Shared Infrastructure)

**Purpose**: Validation harness structure, type definitions, and core project setup

- [x] T001 Verify project build toolchain and vitest test runner configuration in `vitest.config.ts` and `package.json`
- [x] T002 [P] Export core validation types (`ValidationDiagnostic`, `ValidationResult`, `ValidateSiteSpecOptions`) in `src/types/sitespec.ts`
- [x] T003 [P] Set up validation fixture repository for valid and invalid golden specs in `tests/fixtures/`

---

## Phase 2: Foundational (Blocking Prerequisites)

**Purpose**: Core schema primitives and deterministic parser/hasher that all validation stages depend upon

- [x] T004 Implement and verify canonical YAML/JSON parser in `src/canonical/serializer.ts`
- [x] T005 [P] Implement deterministic canonical SHA-256 content hashing in `src/canonical/hash.ts`
- [x] T006 [P] Ensure core schema primitives and metadata Zod validators in `src/schema/primitives.ts` and `src/schema/metadata.ts` are strictly typed
- [x] T007 Configure unified diagnostic collection pipeline and error code mapping in `src/validator/index.ts`

**Checkpoint**: Foundation ready — user story implementations can now be verified independently.

---

## Phase 3: User Story 1 - Gatekeeper for Downstream Generators (Priority: P1) 🎯 MVP

**Goal**: Deliver a reliable multi-stage validation engine that certifies incoming specifications before generation, preventing invalid, broken, or ambiguous input from reaching downstream adapters.

**Independent Test**: Execute `validateSiteSpec` against valid enterprise specs (passes with `valid: true`) and broken specifications (fails with `valid: false` and exact error diagnostics).

### Tests for User Story 1
- [x] T008 [P] [US1] Unit and integration tests for syntactic schema validation (Stage 1) in `tests/integration/validation-rules.test.ts`
- [x] T009 [P] [US1] Integration tests for referential integrity checking (Stage 2) in `tests/integration/validation-rules.test.ts`
- [x] T010 [P] [US1] End-to-end certification test against golden specification in `tests/integration/veridian-peak.test.ts`

### Implementation for User Story 1
- [x] T011 [US1] Implement Stage 1 Syntactic & Schema validator with Zod in `src/validator/stage1-syntactic.ts` to validate required sections (`site`, `design_tokens`, `information_architecture`, `content_model`) and emit `VAL-SYN-*` codes
- [x] T012 [US1] Implement Stage 2 Referential Integrity validator in `src/validator/stage2-referential.ts` to verify page block component references against the component registry (`VAL-REF-001`)
- [x] T013 [US1] Implement entity and taxonomy referential validation in `src/validator/stage2-referential.ts` to catch unresolved entity references (`VAL-REF-002`) and taxonomy references (`VAL-REF-003`)
- [x] T014 [US1] Implement navigation target and parent page hierarchy validation in `src/validator/stage2-referential.ts` (`VAL-REF-004`, `VAL-REF-005`)
- [x] T015 [US1] Implement Stage 3 Consistency & Domain Semantics in `src/validator/stage3-consistency.ts` to detect circular page hierarchies (`VAL-CON-002`) and duplicate slugs (`VAL-CON-003`)
- [x] T016 [US1] Implement WCAG AA color contrast ratio validation in `src/validator/wcag-contrast.ts` and integrate into Stage 3 (`VAL-CON-005`)
- [x] T017 [US1] Wire all stages together in `src/validator/index.ts` with `validateSiteSpec()` returning typed `ValidationResult`

**Checkpoint**: User Story 1 is fully functional. Any downstream generator can now call `validateSiteSpec()` as an automated gatekeeper.

---

## Phase 4: User Story 2 - Developer CLI Validation & Actionable Diagnostics (Priority: P2)

**Goal**: Provide human-friendly CLI and machine-readable JSON interfaces with color-coded diagnostic reporting, `--verify-hash`, and `--strict-warnings`.

**Independent Test**: Run `sitespec validate <file>` in terminal, confirming human-readable output, non-zero exit codes on errors, and parseable JSON with `--json`.

### Tests for User Story 2
- [x] T018 [P] [US2] CLI integration test verifying terminal exit codes (`0`, `1`, `2`) and flag behavior in `tests/integration/cli.test.ts`
- [x] T019 [P] [US2] Contract test verifying `--json` output payload structure matches contract in `tests/contract/cli-contract.test.ts`

### Implementation for User Story 2
- [x] T020 [US2] Implement CLI command runner for `sitespec validate` in `src/cli/sitespec.ts` supporting file path resolution
- [x] T021 [US2] Implement human-readable formatted console diagnostic reporting with paths and suggestions in `src/cli/sitespec.ts`
- [x] T022 [US2] Implement `--json` flag output emission in `src/cli/sitespec.ts`
- [x] T023 [US2] Implement `--strict-warnings` and `--verify-hash` flags with corresponding exit code enforcement in `src/cli/sitespec.ts`

**Checkpoint**: User Stories 1 AND 2 are complete. Developers can inspect specs via CLI or CI pipeline.

---

## Phase 5: User Story 3 - Version Management & Compatibility Verification (Priority: P3)

**Goal**: Validate `sitespec_version` compatibility, handle deprecations, and pre-flight adapter capabilities.

**Independent Test**: Validate specs across supported versions (`1.0.0`, `1.x`), reject incompatible future majors (`2.0.0`), and run capability checks against mock adapter manifests.

### Tests for User Story 3
- [x] T024 [P] [US3] Unit tests for version range evaluation and migration paths in `tests/unit/migration.test.ts`
- [x] T025 [P] [US3] Contract tests for adapter capability pre-flight matching in `tests/contract/adapter-capabilities.test.ts`

### Implementation for User Story 3
- [x] T026 [US3] Implement semantic version parser and migration helper in `src/governance/migration.ts`
- [x] T027 [US3] Implement adapter capability pre-flight validator in `src/governance/capabilities.ts`
- [x] T028 [US3] Wire version and deprecation checks into `src/validator/stage1-syntactic.ts` emitting `VAL-SYN-003` for incompatible schemas
- [x] T029 [US3] Add `sitespec check-compat` command in `src/cli/sitespec.ts` to pre-flight validate specs against target adapter manifests

**Checkpoint**: All user stories are implemented and independently verifiable.

---

## Phase 6: Polish & Cross-Cutting Concerns

**Purpose**: Verification against quickstart guide, JSON schema export, documentation, and build hygiene

- [x] T030 [P] Implement and test JSON Schema Draft 2020-12 exporter in `src/schema/index.ts` and `tests/contract/schema-export.test.ts`
- [x] T031 Run end-to-end quickstart scenarios in `specs/002-validation-engine/quickstart.md`
- [x] T032 Verify package exports and build artifact generation via `npm run build` and `npm test`
- [x] T033 Update root documentation `README.md` with CLI validation instructions and exit code specifications

---

## Dependencies & Execution Order

### Phase Dependencies
- **Setup (Phase 1)**: Can start immediately.
- **Foundational (Phase 2)**: Depends on Phase 1; blocks all User Stories.
- **User Story 1 (Phase 3 - P1)**: Core gatekeeper pipeline; blocks generator consumption.
- **User Story 2 (Phase 4 - P2)**: CLI interface; depends on US1 validator core.
- **User Story 3 (Phase 5 - P3)**: Versioning & adapter capability checking; depends on US1.
- **Polish (Phase 6)**: Final packaging and quickstart verification.

### Parallel Opportunities
- In Phase 1: T002 (Types) and T003 (Fixtures) can run concurrently.
- In Phase 2: T005 (Hash) and T006 (Schema Primitives) can run concurrently.
- In Phase 3: Tests T008, T009, T010 can be developed in parallel with modular validators T011, T012, T015, T016.
- In Phase 4 & 5: US2 (CLI) and US3 (Governance) can proceed in parallel once US1 core pipeline is stable.

---

## Implementation Strategy: MVP First

1. **MVP Scope**: Complete Phase 1, Phase 2, and Phase 3 (User Story 1).
2. **Validate**: Run `npm test` and execute `validateSiteSpec()` against both valid and invalid fixtures.
3. **Extend**: Add Phase 4 (CLI polish) and Phase 5 (Version governance).
4. **Deploy / Release**: Expose as `@sitespec/core` validator ready for Phase 2 (Astro Generator MVP).
