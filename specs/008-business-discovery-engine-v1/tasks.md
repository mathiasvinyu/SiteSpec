# Tasks: Business Discovery Engine v1

**Input**: Design documents from `/specs/008-business-discovery-engine-v1/` (`spec.md`, `plan.md`, `research.md`, `data-model.md`, `contracts/`, `quickstart.md`)

**Prerequisites**: `spec.md`, `plan.md`, `data-model.md`, `contracts/`

**Tests**: Includes deterministic unit, schema validation, and contract tests per testing strategy in specification.

**Organization**: Tasks are grouped by user story to enable independent implementation and testing of each story.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: Can run in parallel (different files, no dependencies)
- **[Story]**: Which user story this task belongs to (`[US1]`, `[US2]`, `[US3]`)
- Exact file paths are provided for all tasks

---

## Phase 1: Setup (Shared Infrastructure)

**Purpose**: Package initialization and TypeScript workspace configuration for `packages/business-discovery`

- [x] T001 Create `packages/business-discovery` workspace directory with `package.json` and `tsconfig.json` configuring module exports and path aliases
- [x] T002 [P] Create test harness configuration and vitest setup in `packages/business-discovery/vitest.config.ts`
- [x] T003 [P] Add reference and test fixtures in `packages/business-discovery/tests/fixtures/wealth-management-profile.json` and `packages/business-discovery/tests/fixtures/sample-conversations.ts`

---

## Phase 2: Foundational (Blocking Prerequisites)

**Purpose**: Core domain types, canonical schemas, and AI completion abstraction required by all discovery workflows

**⚠️ CRITICAL**: Must be completed before user stories begin.

- [x] T004 Define TypeScript domain interfaces (`BusinessProfile`, `BusinessOverview`, `AudienceDefinition`, `OfferingCatalog`, `LocationScope`, `BrandPositioning`, `WebsiteGoals`, `ContentPriorities`, `TrustSignals`, `ConfidenceReport`) matching `data-model.md` in `packages/business-discovery/src/types/business-profile.ts`
- [x] T005 [P] Define `DiscoverySession`, `DiscoveryMessage`, `DiscoveryStage`, and `DiscoveryQuestion` interfaces in `packages/business-discovery/src/types/discovery-session.ts`
- [x] T006 Implement canonical Zod schema and validators with strict field constraints (`schemaVersion: "1.0.0"`, `businessModel` enum, required non-empty overview/offerings invariants) in `packages/business-discovery/src/schemas/business-profile.schema.ts`
- [x] T007 [P] Implement Zod schemas for discovery session, stage state, and questions in `packages/business-discovery/src/schemas/discovery-session.schema.ts`
- [x] T008 [P] Implement provider-agnostic `AICompletionProvider` contract interface in `packages/business-discovery/src/providers/ai-provider.interface.ts`
- [x] T009 Implement deterministic fixture-based `MockAIProvider` adhering to `AICompletionProvider` with zero network overhead in `packages/business-discovery/src/providers/mock-ai-provider.ts`
- [x] T010 Unit test canonical Zod schema validation and failure invariants in `packages/business-discovery/tests/schemas/business-profile.schema.test.ts`

**Checkpoint**: Foundation ready — domain models, schemas, and mock AI provider verified.

---

## Phase 3: User Story 1 - Natural Language Conversational Discovery & Extraction (Priority: P1) 🎯 MVP

**Goal**: Transform raw, unstructured business descriptions into validated `BusinessProfile` objects with initial field population and confidence markers without technical jargon.

**Independent Test**: Supply raw natural language business text to `ProfileExtractor` via `MockAIProvider` and assert that a valid `BusinessProfile` is produced conforming strictly to the schema with zero downstream technical leaks.

### Tests for User Story 1

- [x] T011 [P] [US1] Unit test for `ProfileExtractor` parsing natural language into `BusinessProfile` in `packages/business-discovery/tests/engine/profile-extractor.test.ts`
- [x] T012 [P] [US1] Contract test verifying `AICompletionProvider` structured output generation in `packages/business-discovery/tests/providers/ai-provider.contract.test.ts`

### Implementation for User Story 1

- [x] T013 [P] [US1] Implement domain extraction prompt templates with strict anti-leakage guards in `packages/business-discovery/src/prompts/extraction.prompts.ts`
- [x] T014 [US1] Implement `ProfileExtractor` service using `AICompletionProvider` to extract structured sections from narrative text in `packages/business-discovery/src/engine/profile-extractor.ts`
- [x] T015 [US1] Implement progressive profile merger to combine incremental conversational extractions without overwriting confirmed facts in `packages/business-discovery/src/engine/profile-merger.ts`
- [x] T016 [US1] Export extraction capabilities in `packages/business-discovery/src/index.ts`

**Checkpoint**: User Story 1 MVP complete — users can provide business text and obtain an extracted, validated `BusinessProfile`.

---

## Phase 4: User Story 2 - Progressive Discovery Workflow & Confidence Assessment (Priority: P2)

**Goal**: Implement a staged 6-phase discovery progression (Business Basics → Audience → Offerings → Goals & CTAs → Content Priorities → Review) that scores completeness, identifies missing critical info, and generates targeted questions.

**Independent Test**: Run a multi-turn discovery session through `DiscoveryEngine`, verifying stage progression, confidence calculation, and generation of <= 3 targeted questions per round.

### Tests for User Story 2

- [x] T017 [P] [US2] Unit test for `ConfidenceEvaluator` gap detection and scoring in `packages/business-discovery/tests/engine/confidence-evaluator.test.ts`
- [x] T018 [P] [US2] Unit test for `QuestionGenerator` producing non-repetitive business questions in `packages/business-discovery/tests/engine/question-generator.test.ts`
- [x] T019 [P] [US2] Integration test for multi-turn `DiscoveryEngine` workflow across all 6 stages in `packages/business-discovery/tests/engine/discovery-engine.test.ts`

### Implementation for User Story 2

- [x] T020 [P] [US2] Implement deterministic `ConfidenceEvaluator` scoring completeness (0-100%) and classifying attributes into `HIGH_CONFIDENCE`, `LOW_CONFIDENCE_ASSUMPTION`, and `MISSING` in `packages/business-discovery/src/engine/confidence-evaluator.ts`
- [x] T021 [P] [US2] Implement question generation prompts prioritized by business impact in `packages/business-discovery/src/prompts/question-generation.prompts.ts`
- [x] T022 [US2] Implement `QuestionGenerator` service generating max 3 prioritized questions targeting critical gaps in `packages/business-discovery/src/engine/question-generator.ts`
- [x] T023 [US2] Implement stage definitions, completion rules, and transition logic in `packages/business-discovery/src/engine/stages.ts`
- [x] T024 [US2] Implement `DiscoveryEngine` orchestrating multi-turn sessions, message history, and stage advancement in `packages/business-discovery/src/engine/discovery-engine.ts`

**Checkpoint**: User Story 2 complete — progressive staged discovery with confidence scoring and targeted gap resolution operational.

---

## Phase 5: User Story 3 - Human Review, Profile Mutation, and Sign-Off (Priority: P3)

**Goal**: Provide a human review and approval manager allowing stakeholders to inspect the profile, edit/override values, verify assumptions, and execute sign-off with immutable snapshot locking.

**Independent Test**: Take an under-review `BusinessProfile`, mutate fields via `ProfileReviewManager`, verify human-verified flag updates, attempt premature approval with blocking gaps (expect failure), resolve gaps, and execute successful approval locking.

### Tests for User Story 3

- [x] T025 [P] [US3] Unit and contract test for `ProfileReviewManager` mutation, assumption verification, and approval gating in `packages/business-discovery/tests/review/review-manager.test.ts`
- [x] T026 [P] [US3] Integration test verifying immutable locking and version serialization in `packages/business-discovery/tests/review/profile-serialization.test.ts`

### Implementation for User Story 3

- [x] T027 [US3] Implement `ProfileReviewManager` with `updateField`, `verifyAssumption`, `canApprove`, and `approve` methods in `packages/business-discovery/src/review/review-manager.ts`
- [x] T028 [US3] Implement immutable snapshot serializer and version bumper in `packages/business-discovery/src/review/profile-serializer.ts`
- [x] T029 [US3] Wire `ProfileReviewManager` into `DiscoveryEngine.getReviewManager()` in `packages/business-discovery/src/engine/discovery-engine.ts`

**Checkpoint**: User Story 3 complete — human governance and sign-off gating fully enforced.

---

## Phase 6: Polish & Cross-Cutting Concerns

**Purpose**: End-to-end quickstart scenario validation, root workspace integration, and exports

- [x] T030 Export public API surfaces and types in `packages/business-discovery/src/index.ts`
- [x] T031 Implement end-to-end validation script runnable via npm/node demonstrating full flow in `packages/business-discovery/examples/end-to-end-discovery.ts`
- [x] T032 Verify quickstart guide test scenarios from `specs/008-business-discovery-engine-v1/quickstart.md`
- [x] T033 Run root `npm run test` across monorepo ensuring zero regressions in existing SiteSpec and adapter suites

---

## Dependencies & Execution Order

### Phase Dependencies

- **Setup (Phase 1)**: No dependencies — start immediately
- **Foundational (Phase 2)**: Depends on Phase 1 — BLOCKS all user stories
- **User Story 1 (Phase 3 - MVP)**: Depends on Phase 2
- **User Story 2 (Phase 4)**: Depends on Phase 3
- **User Story 3 (Phase 5)**: Depends on Phase 4
- **Polish (Phase 6)**: Depends on all stories completed

### Parallel Opportunities

- Within Phase 1: `T002` and `T003` can execute in parallel after `T001`.
- Within Phase 2: `T005`, `T007`, `T008` can execute in parallel after `T004`.
- Within Phase 3: `T011`, `T012`, `T013` can be authored in parallel.
- Within Phase 4: `T017`, `T018`, `T020`, `T021` can be developed in parallel.
- Within Phase 5: `T025` and `T026` can be developed in parallel.

---

## Implementation Strategy

### MVP First (User Story 1 Only)
1. Complete Phase 1 (Setup) and Phase 2 (Foundational types & schemas).
2. Complete Phase 3 (User Story 1: Narrative extraction to validated `BusinessProfile`).
3. **Validate MVP**: Test natural language extraction offline with `MockAIProvider`.

### Incremental Delivery
1. Foundation + US1 = Working Business Profile Generator.
2. US2 = Intelligent gap detection, confidence scoring, and multi-turn questions.
3. US3 = Human review, field overrides, and approval sign-off.
4. Polish = End-to-end integration and monorepo regression verification.
