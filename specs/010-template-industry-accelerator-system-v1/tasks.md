# Tasks: Template & Industry Accelerator System v1

**Input**: Design documents from `specs/010-template-industry-accelerator-system-v1/`
**Prerequisites**: [plan.md](file:///Volumes/Sandbox/SiteSpec/specs/010-template-industry-accelerator-system-v1/plan.md), [spec.md](file:///Volumes/Sandbox/SiteSpec/specs/010-template-industry-accelerator-system-v1/spec.md), [research.md](file:///Volumes/Sandbox/SiteSpec/specs/010-template-industry-accelerator-system-v1/research.md), [data-model.md](file:///Volumes/Sandbox/SiteSpec/specs/010-template-industry-accelerator-system-v1/data-model.md), [contracts/](file:///Volumes/Sandbox/SiteSpec/specs/010-template-industry-accelerator-system-v1/contracts/)

## Format: `[ID] [P?] [Story?] Description`

- **[P]**: Can run in parallel (different files, no dependencies)
- **[Story]**: Which user story this task belongs to (e.g., US1, US2, US3, US4, US5, US6)
- Exact file paths included in all descriptions

---

## Phase 1: Setup (Shared Infrastructure)

**Purpose**: Package structure initialization and workspace configuration

- [x] T001 Initialize package directories and `package.json` manifests for all 8 accelerator packages (`packages/accelerator-framework`, `packages/accelerator-validation`, `packages/accelerator-registry`, `packages/industry-models`, `packages/accelerator-engine`, `packages/accelerator-recommendation`, `packages/accelerator-authoring`, `packages/accelerator-governance`)
- [x] T002 [P] Configure TypeScript configuration `tsconfig.json` across packages with strict typing and project references
- [x] T003 [P] Configure Vitest test runner configuration in `vitest.config.ts` to include accelerator packages

---

## Phase 2: Foundational (Blocking Prerequisites)

**Purpose**: Core framework interfaces, schemas, and validation infrastructure that ALL user stories depend upon

- [x] T004 Define core accelerator types, interfaces, and enums in `packages/accelerator-framework/src/types.ts` (`Accelerator`, `DiscoveryGuidance`, `ArchitectureGuidance`, `ContentGuidance`, `DesignGuidance`, `AcceleratorRule`, `AcceleratorScope`, `AcceleratorMetadata`)
- [x] T005 [P] Define framework constants and default schemas in `packages/accelerator-framework/src/constants.ts` and export from `packages/accelerator-framework/src/index.ts`
- [x] T006 Implement comprehensive Zod validation schemas for all accelerator models in `packages/accelerator-validation/src/schemas.ts`
- [x] T007 Implement validator engine with path-addressed diagnostics in `packages/accelerator-validation/src/validator.ts` and export from `packages/accelerator-validation/src/index.ts`
- [x] T008 [P] Write unit tests for accelerator schema validation in `packages/accelerator-validation/tests/validator.test.ts`

**Checkpoint**: Foundation ready - Core types and validation are verified and ready for story implementation.

---

## Phase 3: User Story 1 - Accelerate Project Creation with an Industry Accelerator (Priority: P1) 🎯 MVP

**Goal**: Apply an industry accelerator (e.g. Veterinary Clinic) to generate recommended discovery, architecture, content models, and design systems conforming to canonical SiteSpec schemas.

**Independent Test**: Instantiate an application request with `core:veterinary-clinic`, execute `AcceleratorApplicationEngine.apply()`, and verify the generated blueprint contains recommended pages (Emergency, Services, Team), content entities (Veterinarian, Service), and design tokens without framework/CMS leakage.

- [x] T009 [P] [US1] Create test suite for accelerator application engine in `packages/accelerator-engine/tests/applicator.test.ts`
- [x] T010 [P] [US1] Implement Veterinary Clinic reference accelerator model in `packages/industry-models/src/veterinary/index.ts`
- [x] T011 [P] [US1] Implement Accounting Firm reference accelerator model in `packages/industry-models/src/accounting/index.ts`
- [x] T012 [P] [US1] Implement Law Firm reference accelerator model in `packages/industry-models/src/legal/index.ts`
- [x] T013 [P] [US1] Implement B2B SaaS reference accelerator model in `packages/industry-models/src/saas/index.ts`
- [x] T014 [US1] Export reference models from `packages/industry-models/src/index.ts`
- [x] T015 [US1] Implement `BlueprintImpactAnalyzer` in `packages/accelerator-engine/src/impact-analyzer.ts` to compute added/modified pages, entities, and tokens
- [x] T016 [US1] Implement `AcceleratorApplicationEngine` in `packages/accelerator-engine/src/applicator.ts` and export from `packages/accelerator-engine/src/index.ts`
- [x] T017 [US1] Validate end-to-end accelerator application against canonical SiteSpec schema in `packages/accelerator-engine/tests/sitespec-generation.test.ts`

**Checkpoint**: User Story 1 is complete. New projects can be generated from industry accelerators into valid canonical SiteSpec specifications.

---

## Phase 4: User Story 2 - Accelerator Composition with Company Preferences & Requirements (Priority: P1)

**Goal**: Deterministically compose Base Industry Accelerators with Company Preferences and Project Requirements, supporting overrides and custom entities.

**Independent Test**: Pass an industry accelerator, company profile (brand colors, tone, custom services), and project requirements (additional pages and custom entity) into the composer, asserting that preferences override defaults and custom entities are merged with provenance.

- [x] T018 [P] [US2] Create composition test suite verifying 3-layer deterministic merging in `packages/accelerator-engine/tests/composer.test.ts`
- [x] T019 [US2] Implement deterministic deep merge and slug-collision resolution in `packages/accelerator-engine/src/composer.ts`
- [x] T020 [US2] Implement design token cascade (Base Trait $\to$ Company Palette $\to$ Project Tokens) in `packages/accelerator-engine/src/design-composer.ts`
- [x] T021 [US2] Integrate composition pipeline into `AcceleratorApplicationEngine` in `packages/accelerator-engine/src/applicator.ts`
- [x] T022 [US2] Implement provenance tracking (`sourceAcceleratorId`, `sourceVersion`, `composedAt`) in `packages/accelerator-engine/src/provenance.ts`

**Checkpoint**: User Story 2 is complete. Accelerators can be composed with company preferences and project requirements deterministically.

---

## Phase 5: User Story 3 - Accelerator Registry, Validation & Version Management (Priority: P2)

**Goal**: Store, index, version (SemVer), validate, and discover accelerators with multi-tier scoping (`core`, `organization`, `private`, `public`).

**Independent Test**: Register accelerators into memory and file-system registry backends, perform searches by industry, query by version constraints, and assert invalid packages fail registration with diagnostic paths.

- [x] T023 [P] [US3] Create registry contract test suite in `packages/accelerator-registry/tests/registry.test.ts`
- [x] T024 [P] [US3] Implement `MemoryRegistryBackend` in `packages/accelerator-registry/src/memory-backend.ts`
- [x] T025 [US3] Implement `FileSystemRegistryBackend` with local directory discovery in `packages/accelerator-registry/src/file-system-backend.ts`
- [x] T026 [US3] Implement `AcceleratorRegistry` manager supporting SemVer resolution and scoping in `packages/accelerator-registry/src/registry.ts` and export from `packages/accelerator-registry/src/index.ts`
- [x] T027 [US3] Implement remaining 4 reference industry models in `packages/industry-models/src/` (Healthcare in `healthcare/index.ts`, Construction in `construction/index.ts`, Agency in `agency/index.ts`, Education in `education/index.ts`)
- [x] T028 [US3] Load and verify all 8 reference industry accelerators in registry test in `packages/accelerator-registry/tests/builtin-loading.test.ts`

**Checkpoint**: User Story 3 is complete. The registry catalogs, versions, and resolves accelerators reliably.

---

## Phase 6: User Story 4 - Custom Organization Accelerator Authoring & Publishing (Priority: P2)

**Goal**: Enable organizations (e.g. 3rd Edge Agency, Ubuntu Sites) to author, extract from approved SiteSpecs, parameterize client variables, and publish proprietary accelerators.

**Independent Test**: Extract an accelerator package from an existing SiteSpec fixture, parameterize company tokens into placeholders, validate with `accelerator-validation`, and publish to an organization namespace (`org:my-agency`).

- [x] T029 [P] [US4] Create authoring and extraction test suite in `packages/accelerator-authoring/tests/authoring.test.ts`
- [x] T030 [US4] Implement `SiteSpecAcceleratorExtractor` in `packages/accelerator-authoring/src/extractor.ts` to convert SiteSpecs into generalized accelerator templates
- [x] T031 [US4] Implement `AcceleratorPackager` in `packages/accelerator-authoring/src/packager.ts` to bundle, validate, and write accelerator distribution archives
- [x] T032 [US4] Export authoring tools from `packages/accelerator-authoring/src/index.ts`
- [x] T033 [US4] Implement authoring CLI helper commands in `packages/cli-commands/src/accelerators-author.ts`

**Checkpoint**: User Story 4 is complete. Organizations can curate, extract, and distribute their own signature accelerators.

---

## Phase 7: User Story 5 - Recommendation Engine for Industry & Goal Matching (Priority: P3)

**Goal**: Provide deterministic, weighted scoring matching business profiles (industry, business model, goals, audience) to recommended accelerators with explainable rationales.

**Independent Test**: Pass business profile descriptions (e.g. "Small veterinary clinic offering emergency surgery") into `RecommendationEngine`, asserting the Veterinary Clinic accelerator is ranked top with confidence $>0.8$ and explainable match reasons.

- [x] T034 [P] [US5] Create recommendation test suite in `packages/accelerator-recommendation/tests/recommender.test.ts`
- [x] T035 [US5] Implement taxonomy and token matcher in `packages/accelerator-recommendation/src/matcher.ts`
- [x] T036 [US5] Implement multi-factor scoring engine in `packages/accelerator-recommendation/src/recommender.ts` and export from `packages/accelerator-recommendation/src/index.ts`
- [x] T037 [US5] Implement modular add-on suggestion generator in `packages/accelerator-recommendation/src/addons.ts`

**Checkpoint**: User Story 5 is complete. Users receive instant, explainable recommendations based on their business profile.

---

## Phase 8: User Story 6 - Accelerator Governance, Diffing & Review Workflows (Priority: P3)

**Goal**: Support visual/structural diffing against accelerator baselines, upgrade diffing when upstream accelerators evolve, and human approval tracking in the governance audit trail.

**Independent Test**: Apply an accelerator, apply modifications, compute baseline diff, and verify the diff engine reports added/modified/removed elements and logs the action to `.sitespec/audit.jsonl`.

- [x] T038 [P] [US6] Create accelerator governance test suite in `packages/accelerator-governance/tests/governance.test.ts`
- [x] T039 [US6] Implement baseline and upgrade semantic diffing in `packages/accelerator-governance/src/diff.ts`
- [x] T040 [US6] Implement audit trail integration and provenance tracking in `packages/accelerator-governance/src/audit.ts` and export from `packages/accelerator-governance/src/index.ts`
- [x] T041 [US6] Connect accelerator application results to review approval workflow staging in `packages/accelerator-governance/src/review-bridge.ts`

**Checkpoint**: User Story 6 is complete. Accelerators adhere strictly to human oversight and constitutional governance.

---

## Phase 9: CLI Commands & Unified Workflow Integration

**Purpose**: Connect accelerator tools to the unified SiteSpec CLI interface

- [x] T042 [P] Implement `sitespec accelerators list` and `sitespec accelerators inspect` in `packages/cli-commands/src/accelerators-list.ts`
- [x] T043 [P] Implement `sitespec accelerators recommend` in `packages/cli-commands/src/accelerators-recommend.ts`
- [x] T044 Implement `sitespec accelerators apply` in `packages/cli-commands/src/accelerators-apply.ts`
- [x] T045 [P] Implement `sitespec accelerators validate` in `packages/cli-commands/src/accelerators-validate.ts`
- [x] T046 Register `accelerators` command group in the main CLI entry point `packages/cli/src/index.ts` or `packages/cli-commands/src/index.ts`

---

## Phase 10: Polish & Cross-Cutting Concerns

**Purpose**: Cross-industry matrix testing, golden verification, documentation, and quickstart validation

- [x] T047 [P] Run end-to-end test matrix across all 8 reference industries in `tests/matrix/accelerators-matrix.test.ts`
- [x] T048 Verify 100% technology independence across all models (assert no Astro, Next.js, WordPress, or Cloudflare tokens leak into specifications) in `tests/matrix/technology-independence.test.ts`
- [x] T049 [P] Update developer documentation in `docs/authoring-accelerators.md`
- [x] T050 Validate all scenarios in `specs/010-template-industry-accelerator-system-v1/quickstart.md`

---

## Dependencies & Execution Order

### Phase Dependencies
- **Setup (Phase 1)**: Can start immediately.
- **Foundational (Phase 2)**: Depends on Setup; BLOCKS all user stories.
- **US1 (Phase 3 - Priority P1)**: Depends on Phase 2; Delivers initial working accelerator MVP.
- **US2 (Phase 4 - Priority P1)**: Depends on US1; Delivers composition and company preference overrides.
- **US3 (Phase 5 - Priority P2)**: Depends on Phase 2 and reference models; Delivers registry and all 8 industries.
- **US4 (Phase 6 - Priority P2)**: Depends on US1 & US3; Delivers custom authoring and extraction.
- **US5 (Phase 7 - Priority P3)**: Depends on US3; Delivers explainable recommendation engine.
- **US6 (Phase 8 - Priority P3)**: Depends on US1 & US2; Delivers governance diffing and audit integration.
- **CLI (Phase 9)**: Depends on US1-US5.
- **Polish (Phase 10)**: Depends on all prior phases.

---

## Implementation Strategy (MVP First)

1. Complete **Phase 1 (Setup)** + **Phase 2 (Foundational)**.
2. Complete **Phase 3 (User Story 1 - MVP)**: Veterinary & Accounting reference accelerators applying into valid SiteSpecs.
3. Validate User Story 1 independently with `applicator.test.ts` and `sitespec-generation.test.ts`.
4. Proceed to **Phase 4 (User Story 2)** for composition and preferences.
5. Expand with **Phase 5 (User Story 3)** for full registry and all 8 industries.
6. Deliver authoring, recommendations, governance, and CLI in sequential milestones.
