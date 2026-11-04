# Tasks: Specification Factory Validation Program v1

**Input**: Design documents from `/specs/012-factory-validation-program-v1/`

**Prerequisites**: plan.md (required), spec.md (required for user stories), research.md, data-model.md, contracts/

**Tests**: Tests are explicitly required for the validation program to verify the full 10-project matrix, scoring dimensions, refinement scenarios, and dashboard generation.

**Organization**: Tasks are grouped by user story to enable independent implementation and testing of each story.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: Can run in parallel (different files, no dependencies)
- **[Story]**: Which user story this task belongs to (e.g., US1, US2, US3, US4)
- Exact file paths included in all task descriptions

---

## Phase 1: Setup (Shared Infrastructure)

**Purpose**: Package initialization, types, and contract definitions

- [X] T001 Initialize package structure and configuration in packages/factory-validation-engine/package.json
- [X] T002 [P] Implement core TypeScript types in packages/factory-validation-engine/src/types.ts per data-model.md (IndustrySector, LifecycleStage, ValidationProject, ValidationScorecard, RefinementScenario, ValidationFinding, ValidationDashboardSummary)
- [X] T003 [P] Implement contract definitions in packages/factory-validation-engine/src/contracts.ts per contracts/factory-validation.contract.ts

---

## Phase 2: Foundational (Blocking Prerequisites)

**Purpose**: Core lifecycle execution harness and pipeline stage runners

**⚠️ CRITICAL**: Must be completed before user stories can execute the validation matrix

- [X] T004 Implement project archetype registry and loader in packages/factory-validation-engine/src/archetypes/registry.ts
- [X] T005 [P] Implement lifecycle stage orchestrator (Discovery, Architecture, Content Model, Design System, SiteSpec, Review, Generation, Deployment) in packages/factory-validation-engine/src/lifecycle-runner.ts
- [X] T006 [P] Implement deterministic build & smoke-test execution helper in packages/factory-validation-engine/src/smoke-runner.ts
- [X] T007 Implement baseline unit tests for lifecycle runner in packages/factory-validation-engine/tests/lifecycle-runner.test.ts

**Checkpoint**: Foundation ready - project archetypes, scoring, refinement, and dashboard implementation can begin

---

## Phase 3: User Story 1 - Full-Lifecycle 10-Project Cross-Industry Validation (Priority: P1) 🎯 MVP

**Goal**: Execute and verify the complete end-to-end platform lifecycle across 10 industry projects (Professional Services, Local Business, Digital, Complex Multi-Location Enterprise)

**Independent Test**: Running each archetype through `runProjectLifecycle` produces a validated SiteSpec, review approval, deterministic code generation, and 0-error build verification.

### Tests for User Story 1

- [X] T008 [P] [US1] Unit test for Professional Services archetypes lifecycle in packages/factory-validation-engine/tests/archetypes/professional-services.test.ts
- [X] T009 [P] [US1] Unit test for Local Business archetypes lifecycle in packages/factory-validation-engine/tests/archetypes/local-business.test.ts
- [X] T010 [P] [US1] Unit test for Digital archetypes lifecycle in packages/factory-validation-engine/tests/archetypes/digital.test.ts
- [X] T011 [P] [US1] Unit test for Complex Multi-Location Enterprise archetype lifecycle in packages/factory-validation-engine/tests/archetypes/complex-enterprise.test.ts

### Implementation for User Story 1

- [X] T012 [P] [US1] Implement Professional Services archetypes (Accounting Firm, Law Firm, Consulting Firm) in packages/factory-validation-engine/src/archetypes/professional-services.ts
- [X] T013 [P] [US1] Implement Local Business archetypes (Veterinary Practice, Construction Company, Medical Practice) in packages/factory-validation-engine/src/archetypes/local-business.ts
- [X] T014 [P] [US1] Implement Digital archetypes (SaaS Product, Marketing Agency, Online Course Business) in packages/factory-validation-engine/src/archetypes/digital.ts
- [X] T015 [P] [US1] Implement Complex Multi-Location Enterprise archetype in packages/factory-validation-engine/src/archetypes/complex-enterprise.ts
- [X] T016 [US1] Implement 10-project matrix runner in packages/factory-validation-engine/src/matrix-runner.ts (integrates T012-T015)
- [X] T017 [US1] Integrate matrix runner with @sitespec/sitespec-generator and adapter build verification in packages/factory-validation-engine/src/generation-verifier.ts

**Checkpoint**: User Story 1 (10-project lifecycle matrix) is fully functional and testable independently

---

## Phase 4: User Story 2 - Multidimensional Quality Scoring & Metric Collection (Priority: P2)

**Goal**: Systematically calculate and record quantitative scores across the 5 dimensions: Planning Quality, SiteSpec Quality, Generated Site Quality, Accelerator Quality, and AI Refinement Quality.

**Independent Test**: Run scorecard evaluation on completed project runs and verify dimensional scores (0-100) and findings are recorded.

### Tests for User Story 2

- [X] T018 [P] [US2] Unit tests for dimensional scorers in packages/factory-validation-engine/tests/scorers.test.ts

### Implementation for User Story 2

- [X] T019 [P] [US2] Implement Planning Quality scorer in packages/factory-validation-engine/src/scorers/planning-scorer.ts (Architecture validity, user journeys, entity completeness, relationships)
- [X] T020 [P] [US2] Implement SiteSpec Quality scorer in packages/factory-validation-engine/src/scorers/sitespec-scorer.ts (Syntactic schema validation, referential integrity, contradictions)
- [X] T021 [P] [US2] Implement Generated Site Quality scorer in packages/factory-validation-engine/src/scorers/generated-site-scorer.ts (Compilation success, packaging readiness, routes, content models)
- [X] T022 [P] [US2] Implement Accelerator Quality scorer in packages/factory-validation-engine/src/scorers/accelerator-scorer.ts (Recommendation accuracy, utility vs. noise)
- [X] T023 [P] [US2] Implement Refinement Quality scorer in packages/factory-validation-engine/src/scorers/refinement-scorer.ts (Impact accuracy, diff intelligibility, governance gates)
- [X] T024 [US2] Implement Scorecard Aggregator in packages/factory-validation-engine/src/scorers/scorecard-aggregator.ts (combines T019-T023 into ValidationScorecard)

**Checkpoint**: User Story 2 is fully functional; project runs produce complete 5-dimension scorecards

---

## Phase 5: User Story 3 - AI Refinement Stress-Testing & Governance Verification (Priority: P3)

**Goal**: Execute standardized post-generation refinement mutation scenarios ("Add Careers", "Add Secondary Location", "Improve Lead Generation", "Add Resource Library") and evaluate blast radius, diff intelligibility, and governance gates.

**Independent Test**: Apply mutation scenarios to archetypes and verify resulting impact analysis, clean diffs, and governance gate adherence.

### Tests for User Story 3

- [X] T025 [P] [US3] Unit tests for refinement mutation scenarios in packages/factory-validation-engine/tests/refinements.test.ts

### Implementation for User Story 3

- [X] T026 [P] [US3] Implement "Add Careers" mutation scenario in packages/factory-validation-engine/src/refinements/add-careers.ts
- [X] T027 [P] [US3] Implement "Add Secondary Location" mutation scenario in packages/factory-validation-engine/src/refinements/add-location.ts
- [X] T028 [P] [US3] Implement "Improve Lead Generation" mutation scenario in packages/factory-validation-engine/src/refinements/improve-lead-gen.ts
- [X] T029 [P] [US3] Implement "Add Resource Library" mutation scenario in packages/factory-validation-engine/src/refinements/add-resource-library.ts
- [X] T030 [US3] Implement Refinement Engine runner in packages/factory-validation-engine/src/refinements/refinement-runner.ts (integrates T026-T029 with governance checks)

**Checkpoint**: User Stories 1, 2, and 3 work together to validate lifecycles, score quality, and stress-test refinements

---

## Phase 6: User Story 4 - Project Validation Dashboard v1 (Priority: P4)

**Goal**: Deliver the Project Validation Dashboard v1 to track the 10 projects, industry categories, dimensional scores, failures, categorized learnings (missing patterns, weak accelerators, schema gaps, UX improvements), and strategic recommendations.

**Independent Test**: Generate and render dashboard via CLI and JSON export; verify all 10 projects, pass/fail metrics, and categorized findings are displayed.

### Tests for User Story 4

- [X] T031 [P] [US4] Unit test for Dashboard Aggregator and CLI formatter in packages/factory-validation-engine/tests/dashboard.test.ts

### Implementation for User Story 4

- [X] T032 [P] [US4] Implement Dashboard Aggregator and Finding Taxonomist in packages/factory-validation-engine/src/dashboard/aggregator.ts (categorizes findings into missing patterns, weak accelerators, spec gaps, UX checkpoints)
- [X] T033 [P] [US4] Implement CLI validation commands (validate:project, validate:matrix, validate:dashboard) in packages/cli-commands/src/validation.ts and register in src/cli/sitespec.ts
- [X] T034 [US4] Implement JSON export and formatted summary reporter in packages/factory-validation-engine/src/dashboard/reporter.ts

**Checkpoint**: Project Validation Dashboard v1 is fully operational across CLI, JSON reports, and automated summaries

---

## Phase 7: Polish & Cross-Cutting Concerns

**Purpose**: End-to-end integration test matrix, documentation, and performance validation

- [X] T035 Implement comprehensive E2E matrix test in tests/matrix/factory-validation-program.test.ts running all 10 archetypes, scorers, refinements, and dashboard export
- [X] T036 [P] Update platform documentation in docs/factory-validation-program.md detailing the validation methodology, scoring rubrics, and findings taxonomy
- [X] T037 [P] Export initial Validation Program baseline report to reports/factory-validation-baseline-v1.json
- [X] T038 Verify quickstart validation workflow per specs/012-factory-validation-program-v1/quickstart.md and ensure full test suite passes cleanly

---

## Dependencies & Execution Order

### Phase Dependencies

- **Setup (Phase 1)**: No dependencies - can start immediately
- **Foundational (Phase 2)**: Depends on Setup completion - BLOCKS all user stories
- **User Story 1 (Phase 3)**: Depends on Foundational completion - delivers MVP (10-project lifecycle runs)
- **User Story 2 (Phase 4)**: Depends on US1 completion - calculates dimensional scores on project runs
- **User Story 3 (Phase 5)**: Depends on US1 completion - executes refinement mutations
- **User Story 4 (Phase 6)**: Depends on US2 and US3 - aggregates scorecards, findings, and dashboard
- **Polish (Phase 7)**: Depends on all user stories being complete

### Parallel Opportunities

- **Phase 1**: T002, T003 can run in parallel
- **Phase 2**: T005, T006 can run in parallel
- **Phase 3 (US1)**: Archetype definitions T012, T013, T014, T015 can run in parallel; test tasks T008, T009, T010, T011 can run in parallel
- **Phase 4 (US2)**: Dimensional scorers T019, T020, T021, T022, T023 can run in parallel
- **Phase 5 (US3)**: Refinement scenarios T026, T027, T028, T029 can run in parallel
- **Phase 6 (US4)**: Aggregator T032 and CLI commands T033 can run in parallel
- **Phase 7**: Documentation T036 and baseline report T037 can run in parallel

---

## Implementation Strategy

### MVP First (User Story 1 Only)
1. Complete Phase 1: Setup (T001-T003)
2. Complete Phase 2: Foundational (T004-T007)
3. Complete Phase 3: User Story 1 (T008-T017)
4. **Validate MVP**: Verify all 10 projects execute through the 8-stage lifecycle to generation and build verification

### Incremental Delivery
1. Add User Story 2 (T018-T024): Layer in 5-dimensional scoring
2. Add User Story 3 (T025-T030): Layer in post-generation AI refinement stress testing
3. Add User Story 4 (T031-T034): Deliver the Project Validation Dashboard v1
4. Complete Polish (T035-T038): Run end-to-end matrix test and establish baseline report
