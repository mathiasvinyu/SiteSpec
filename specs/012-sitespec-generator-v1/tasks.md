---
description: "Task list for SiteSpec Generator v1 implementation"
---

# Tasks: SiteSpec Generator v1

**Input**: Design documents from `specs/012-sitespec-generator-v1/`
**Prerequisites**: `spec.md`, `plan.md`, `research.md`, `data-model.md`, `contracts/generator-engine.contract.ts`, `quickstart.md`

**Organization**: Tasks are grouped by setup, foundation, user story slices (US1 to US4), and cross-cutting concerns to enable deterministic, vertical implementation and testing.

## Format: `- [ ] [ID] [P?] [Story] Description`

- **[P]**: Parallelizable (touches different files, no unmet dependencies)
- **[Story]**: Associated user story (US1: Deterministic Synthesis, US2: Consistency Validation, US3: Review & Approval Workflow, US4: Multi-Scenario Industry Testing)
- All tasks reference explicit file paths across `packages/sitespec-assembly` and `packages/sitespec-generator`.

---

## Phase 1: Setup (Workspace & Shared Packages)

**Purpose**: Initialize monorepo packages, build configurations, and test runners for `@sitespec/sitespec-assembly` and `@sitespec/sitespec-generator`.

- [X] T001 Initialize `packages/sitespec-assembly/package.json` with workspace dependencies (`@sitespec/core`, `@sitespec/business-discovery`, `@sitespec/architecture-blueprint`, `@sitespec/content-blueprint`, `@sitespec/design-blueprint`, `zod`)
- [X] T002 [P] Initialize `packages/sitespec-generator/package.json` with workspace dependencies (`@sitespec/sitespec-assembly`, `@sitespec/validation`, `commander`, `chalk`)
- [X] T003 [P] Configure TypeScript and Vitest configs in `packages/sitespec-assembly/tsconfig.json` and `packages/sitespec-assembly/vitest.config.ts`
- [X] T004 [P] Configure TypeScript and Vitest configs in `packages/sitespec-generator/tsconfig.json` and `packages/sitespec-generator/vitest.config.ts`

---

## Phase 2: Foundational (Core Models & Deterministic Hash Infrastructure)

**Purpose**: Core types, Zod schemas, diagnostic definitions, and canonical hashing utilities that MUST be complete before blueprint mapping and assembly begin.

**⚠️ CRITICAL**: Blocks all user stories.

- [X] T005 Implement bundle types and Zod schemas (`BlueprintBundle`, `BundleMetadata`) in `packages/sitespec-assembly/src/types/bundle.ts`
- [X] T006 [P] Implement validation diagnostic models (`ValidationDiagnostic`, `CrossValidationResult`) in `packages/sitespec-assembly/src/types/diagnostics.ts`
- [X] T007 [P] Implement synthesis result and report models (`SynthesisResult`, `SynthesisReport`, `SynthesisOptions`) in `packages/sitespec-assembly/src/types/report.ts`
- [X] T008 Implement deterministic JSON canonicalizer and SHA-256 calculation utility `computeCanonicalHash` in `packages/sitespec-assembly/src/assembly/canonical-hash.ts`
- [X] T009 [P] Implement provenance tracking data structure in `packages/sitespec-assembly/src/provenance/provenance-tracker.ts`
- [X] T010 Unit test canonical serialization and hash repeatability in `packages/sitespec-assembly/tests/assembly/canonical-hash.test.ts`

**Checkpoint**: Foundation ready - blueprint mapping and assembly can proceed.

---

## Phase 3: User Story 1 - Deterministic Synthesis of Canonical SiteSpec from Approved Blueprints (Priority: P1) 🎯 MVP

**Goal**: Ingest 4 approved planning blueprints (`BusinessProfile`, `ArchitectureBlueprint`, `ContentModelBlueprint`, `DesignSystemBlueprint`) and deterministically synthesize a complete, valid `SiteSpec v1` document.

**Independent Test**: Load valid blueprint fixture files, execute `SiteSpecAssembler.assemble()`, verify output matches SiteSpec v1 structure, passes downstream `@sitespec/validation`, and matches expected golden JSON.

### Implementation for User Story 1

- [X] T011 [P] [US1] Create test blueprint fixtures (Business, Architecture, Content Model, Design System) in `packages/sitespec-assembly/tests/fixtures/blueprint-bundle.fixture.ts`
- [X] T012 [P] [US1] Implement Business Profile mapper (`mapBusinessProfile`) in `packages/sitespec-assembly/src/mapping/business.mapper.ts` (mapping company details, mission, audience, and locale defaults to `SiteSpec.business`)
- [X] T013 [P] [US1] Implement Architecture Blueprint mapper (`mapArchitectureBlueprint`) in `packages/sitespec-assembly/src/mapping/architecture.mapper.ts` (mapping pages, navigation menus, and journeys to `SiteSpec.pages` and `SiteSpec.navigation`)
- [X] T014 [P] [US1] Implement Content Model Blueprint mapper (`mapContentModelBlueprint`) in `packages/sitespec-assembly/src/mapping/content.mapper.ts` (mapping entities, fields, relationships, taxonomies to `SiteSpec.contentModel`)
- [X] T015 [P] [US1] Implement Design System Blueprint mapper (`mapDesignSystemBlueprint`) in `packages/sitespec-assembly/src/mapping/design.mapper.ts` (mapping colors, typography, spacing, elevations to `SiteSpec.designTokens`)
- [X] T016 [US1] Implement canonical AST normalizer (`normalizeSiteSpec`) in `packages/sitespec-assembly/src/assembly/normalizer.ts` (applying schema defaults, sorting collections deterministically)
- [X] T017 [US1] Implement core assembly pipeline `SiteSpecAssembler.assemble()` in `packages/sitespec-assembly/src/assembly/assembler.ts`
- [X] T018 [US1] Integrate downstream `@sitespec/validation` check into `SiteSpecAssembler.assemble()` in `packages/sitespec-assembly/src/assembly/assembler.ts`
- [X] T019 [US1] Export public API from `packages/sitespec-assembly/src/index.ts`
- [X] T020 [US1] Integration tests for US1 assembly and downstream validator compliance in `packages/sitespec-assembly/tests/assembly/assembler.test.ts`

**Checkpoint**: User Story 1 complete! Monorepo can deterministically assemble approved blueprints into a valid SiteSpec v1 document.

---

## Phase 4: User Story 2 - Pre-Synthesis Cross-Blueprint Consistency Validation & Conflict Detection (Priority: P2)

**Goal**: Inspect input blueprints before synthesis to detect missing cross-references, invalid relationships, token mismatches, and route collisions with actionable diagnostics.

**Independent Test**: Supply blueprints containing deliberate mismatches (e.g. unknown entity binding, conflicting URL slugs, missing color token) and verify the assembler halts with structured error diagnostics identifying exact blueprint paths.

### Implementation for User Story 2

- [X] T021 [P] [US2] Implement entity reference cross-validator in `packages/sitespec-assembly/src/validation/entity-references.validator.ts` (checks that all page component `dataBinding.contentType` exist in `contentModelBlueprint.entities`)
- [X] T022 [P] [US2] Implement route collision and navigation validator in `packages/sitespec-assembly/src/validation/route-collisions.validator.ts` (detects duplicate page paths and verifies navigation targets exist)
- [X] T023 [P] [US2] Implement design token reference validator in `packages/sitespec-assembly/src/validation/token-references.validator.ts` (verifies layout and component token references resolve against `designSystemBlueprint.tokens`)
- [X] T024 [US2] Implement unified pre-synthesis validator `CrossValidator` in `packages/sitespec-assembly/src/validation/cross-validator.ts`
- [X] T025 [US2] Integrate `CrossValidator` into `SiteSpecAssembler` pre-assembly gate in `packages/sitespec-assembly/src/assembly/assembler.ts`
- [X] T026 [US2] Unit and integration tests for cross-blueprint validation failure scenarios in `packages/sitespec-assembly/tests/validation/cross-validator.test.ts`

**Checkpoint**: User Story 2 complete! Conflicting or incomplete blueprints are caught before synthesis with clear diagnostics.

---

## Phase 5: User Story 3 - Candidate Review & Human Approval Lifecycle (Priority: P3)

**Goal**: Provide human-readable review summaries, provenance inspection, and an explicit approval workflow that transitions specifications from `candidate` to `approved` status with an immutable SHA-256 hash.

**Independent Test**: Generate a candidate SiteSpec, render markdown review summary, verify downstream generator rejection for unapproved specs, and execute approval service to lock the specification snapshot.

### Implementation for User Story 3

- [X] T027 [P] [US3] Implement `MarkdownReportFormatter` in `packages/sitespec-generator/src/reports/markdown-report-formatter.ts` (renders summary tables of pages, entities, tokens, diagnostics, and provenance)
- [X] T028 [P] [US3] Implement `BundleLoaderService` in `packages/sitespec-generator/src/services/bundle-loader.service.ts` (loads blueprint JSON/YAML files from disk directory)
- [X] T029 [US3] Implement `GeneratorService` in `packages/sitespec-generator/src/services/generator.service.ts` (orchestrates loading, assembly, writing `sitespec.json`, `synthesis-report.md`, and `provenance.json`)
- [X] T030 [US3] Implement `ApprovalService` in `packages/sitespec-generator/src/services/approval.service.ts` (verifies candidate spec, checks for zero errors, sets status to `approved`, stamps approval metadata and locks hash)
- [X] T031 [US3] Implement CLI commands (`generate`, `validate`, `approve`) in `packages/sitespec-generator/src/cli/commands/` and `packages/sitespec-generator/src/cli/index.ts`
- [X] T032 [US3] Add pre-flight approval gate check to downstream target adapters verifying `status === 'approved'`
- [X] T033 [US3] Integration tests for review, CLI commands, and approval lifecycle in `packages/sitespec-generator/tests/services/generator-service.test.ts`

**Checkpoint**: User Story 3 complete! Full human-in-the-loop governance and candidate-to-approved lifecycle established.

---

## Phase 6: User Story 4 - Multi-Scenario Industry Testing & Regression Fixtures (Priority: P4)

**Goal**: Validate end-to-end assembly against reference industry blueprint suites (Professional Services, Dental/Healthcare, SaaS Product, Local Trades) and verify downstream generator compatibility.

**Independent Test**: Run end-to-end test suite across all industry blueprint fixtures and verify that synthesized SiteSpecs compile cleanly through downstream Astro and WordPress adapters.

### Implementation for User Story 4

- [X] T034 [P] [US4] Create Professional Services industry blueprint bundle fixture in `packages/sitespec-generator/tests/fixtures/industries/professional-services/`
- [X] T035 [P] [US4] Create Healthcare / Dental practice industry blueprint bundle fixture in `packages/sitespec-generator/tests/fixtures/industries/healthcare/`
- [X] T036 [P] [US4] Create B2B SaaS product industry blueprint bundle fixture in `packages/sitespec-generator/tests/fixtures/industries/saas/`
- [X] T037 [US4] Implement end-to-end industry scenario test suite in `packages/sitespec-generator/tests/e2e/industry-scenarios.test.ts`
- [X] T038 [US4] Implement downstream compiler smoke tests connecting synthesized SiteSpec to `packages/astro-generator` and `packages/wordpress-adapter` in `packages/sitespec-generator/tests/e2e/downstream-integration.test.ts`

**Checkpoint**: User Story 4 complete! All industry verticals compile cleanly and feed downstream generators without manual intervention.

---

## Phase 7: Polish & Cross-Cutting Concerns

**Purpose**: Workspace build optimization, documentation, and final validation.

- [X] T039 [P] Update monorepo root `package.json` build and test scripts to include `@sitespec/sitespec-assembly` and `@sitespec/sitespec-generator`
- [X] T040 [P] Create package READMEs in `packages/sitespec-assembly/README.md` and `packages/sitespec-generator/README.md`
- [X] T041 Run quickstart validation scenarios defined in `specs/012-sitespec-generator-v1/quickstart.md`
- [X] T042 Run full repository build and test verification (`npm run build && npm test`)

---

## Dependencies & Execution Order

### Phase Dependencies
1. **Setup (Phase 1)**: Can start immediately.
2. **Foundational (Phase 2)**: Depends on Phase 1 completion. Blocks all User Stories.
3. **User Story 1 (Phase 3 - P1 MVP)**: Depends on Phase 2. Delivers working core synthesis engine.
4. **User Story 2 (Phase 4 - P2)**: Depends on Phase 3 mapper & assembly core.
5. **User Story 3 (Phase 5 - P3)**: Depends on Phase 3 and Phase 4. Delivers CLI, review, and approval services.
6. **User Story 4 (Phase 6 - P4)**: Depends on Phase 5. Proves end-to-end multi-industry pipelines and downstream adapter compatibility.
7. **Polish (Phase 7)**: Depends on completion of all user stories.

### Parallel Opportunities
- In Phase 1: T002, T003, T004 can run in parallel with T001.
- In Phase 2: T006, T007, T009 can run in parallel with T005.
- In Phase 3: T011, T012, T013, T014, T015 can all be implemented in parallel.
- In Phase 4: T021, T022, T023 can run in parallel.
- In Phase 5: T027, T028 can run in parallel.
- In Phase 6: T034, T035, T036 can run in parallel.

---

## Implementation Strategy: MVP First (User Story 1)

1. Complete **Phase 1: Setup** & **Phase 2: Foundational**.
2. Complete **Phase 3: User Story 1**.
3. **STOP & VERIFY**: Run `SiteSpecAssembler.assemble()` on standard test blueprints and pass output to `@sitespec/validation`.
4. Proceed through **Phase 4 (Validation & Conflict)** $\rightarrow$ **Phase 5 (Review & Approval)** $\rightarrow$ **Phase 6 (Industry Scenarios)**.
