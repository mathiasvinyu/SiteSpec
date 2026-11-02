# Tasks: AI Refinement Assistant v1

**Input**: Design documents from `/specs/004-ai-refinement-assistant-v1/`  
**Prerequisites**: [plan.md](./plan.md) (required), [spec.md](./spec.md) (required), [research.md](./research.md), [data-model.md](./data-model.md), [contracts/refinement-services.ts](./contracts/refinement-services.ts)

**Organization**: Tasks are structured by user story and priority order, honoring the constitutional principle: *AI assists planning and refinement; human approval is mandatory; proposed changes are expressed as discrete operations (`target`, `action`, `payload`).*

## Format: `[ID] [P?] [Story] Description`

- **[P]**: Can run in parallel (different files, no dependencies)
- **[Story]**: Mapped user story (`US1`, `US2`, `US3`, `US4`, `US5`, `US6`)
- Explicit package file paths referenced in all tasks

---

## Phase 1: Setup (Monorepo Package Scaffolding)

**Purpose**: Scaffolding new package directories, package.json manifests, tsconfigs, and workspace references.

- [x] T001 [P] Create package manifest and TypeScript configuration for `packages/refinement-prompts` in `packages/refinement-prompts/package.json` and `packages/refinement-prompts/tsconfig.json`
- [x] T002 [P] Create package manifest and TypeScript configuration for `packages/change-rationale` in `packages/change-rationale/package.json` and `packages/change-rationale/tsconfig.json`
- [x] T003 [P] Create package manifest and TypeScript configuration for `packages/change-planner` in `packages/change-planner/package.json` and `packages/change-planner/tsconfig.json`
- [x] T004 [P] Create package manifest and TypeScript configuration for `packages/refinement-assistant` in `packages/refinement-assistant/package.json` and `packages/refinement-assistant/tsconfig.json`
- [x] T005 Register new packages in root `package.json` / workspace configuration and run build check to verify linkage

---

## Phase 2: Foundational (Core Operation & Domain Types)

**Purpose**: Shared types, operation models, and schema validation that ALL downstream user stories depend on.

- [x] T006 Define core operational types (`ProposedOperation`, `OperationAction`, `ChangeProposal`, `RefinementIntent`, `ChangeRationale`, `ProposalStatus`) in `packages/change-planner/src/types.ts`
- [x] T007 [P] Implement Zod schemas for `ProposedOperation` and `ChangeProposal` in `packages/change-planner/src/schemas.ts`
- [x] T008 [P] Define `LLMProvider` interface and base prompt contracts in `packages/refinement-prompts/src/types.ts`
- [x] T009 [P] Implement in-memory & file-based Proposal Store interface in `packages/refinement-assistant/src/types.ts`

**Checkpoint**: Core domain models and interfaces are established across packages.

---

## Phase 3: User Story 1 - Natural Language Refinement Request & Intent Classification (Priority: P1) 🎯 MVP

**Goal**: Accept natural language prompts (e.g., "Add Careers page and job listings", "Make design premium") and deterministically classify intent into architectural, content, design, business, or multi-blueprint domains.

### Tests for User Story 1
- [x] T010 [P] [US1] Unit tests for intent classification benchmark queries (`Add Careers`, `Add Locations`, `Make Design Premium`, `Add FAQ`, `Remove Blog`, `Ambiguous/Out of Scope`) in `packages/change-planner/tests/intent-analyzer.test.ts`

### Implementation for User Story 1
- [x] T011 [P] [US1] Author intent analysis prompt templates and few-shot classification examples in `packages/refinement-prompts/src/prompts/intent-analysis.ts`
- [x] T012 [P] [US1] Implement deterministic heuristic rule fallback for offline intent classification in `packages/refinement-prompts/src/fallbacks/heuristic-intent.ts`
- [x] T013 [US1] Implement `IntentAnalysisEngine` with confidence scoring and target domain extraction in `packages/change-planner/src/intent-analyzer.ts`
- [x] T014 [US1] Implement ambiguity detection and clarification generator for underspecified requests in `packages/change-planner/src/ambiguity-detector.ts`
- [x] T015 [US1] Export Intent Analyzer APIs from `packages/change-planner/src/index.ts`

**Checkpoint**: User Story 1 can accept natural language text and output structured `RefinementIntent` with high accuracy.

---

## Phase 4: User Story 2 - Structured Change Proposal & Rationale Generation (Priority: P1)

**Goal**: Transform classified intent into a structured `ChangeProposal` composed of discrete operations (`{ target, action, payload }`) accompanied by clear human-understandable rationales, preserving baseline immutability.

### Tests for User Story 2
- [x] T016 [P] [US2] Unit tests verifying `ChangeProposal` generation and operation schemas (`target`, `action`, `payload`) in `packages/change-planner/tests/change-planner.test.ts`
- [x] T017 [P] [US2] Unit tests verifying non-empty, contextually relevant rationale generation in `packages/change-rationale/tests/rationale-generator.test.ts`

### Implementation for User Story 2
- [x] T018 [P] [US2] Author change planning prompt templates and operation schemas in `packages/refinement-prompts/src/prompts/change-planning.ts`
- [x] T019 [P] [US2] Implement deterministic fallback planners for benchmark scenarios (`careers-refinement.ts`, `locations-refinement.ts`, `premium-design-refinement.ts`, `faq-refinement.ts`) in `packages/refinement-prompts/src/fallbacks/`
- [x] T020 [US2] Implement `ChangePlanningEngine` synthesizing discrete operations (`architecture.pages`, `contentModel.entities`, `designSystem.tokens`) in `packages/change-planner/src/change-planner.ts`
- [x] T021 [US2] Implement `ChangeRationaleGenerator` linking business drivers and architectural justifications to each `operationId` in `packages/change-rationale/src/rationale-generator.ts`
- [x] T022 [US2] Integrate planner and rationale generator to assemble complete `ChangeProposal` objects in `packages/change-planner/src/proposal-builder.ts`

**Checkpoint**: System generates structured, operation-driven `ChangeProposal` objects with business rationale while leaving baseline specs untouched.

---

## Phase 5: User Story 3 - Blueprint & SiteSpec Impact Analysis (Priority: P1)

**Goal**: Evaluate the complete blast radius of proposed operations across blueprints (`Architecture`, `ContentModel`, `DesignSystem`, `BusinessProfile`) and downstream adapters (`ACF`, `WPGraphQL`, `Astro`).

### Tests for User Story 3
- [x] T023 [P] [US3] Unit tests for Blueprint Impact Analysis (verifying status `MODIFIED`/`UNCHANGED` and item counts) in `packages/impact-analysis/tests/blueprint-impact-analyzer.test.ts`
- [x] T024 [P] [US3] Unit tests for downstream adapter impact generation from operations in `packages/impact-analysis/tests/operation-impact-rules.test.ts`

### Implementation for User Story 3
- [x] T025 [P] [US3] Define blueprint impact report models and delta structures in `packages/impact-analysis/src/types.ts`
- [x] T026 [US3] Implement `BlueprintImpactAnalyzer` computing blueprint modification states and SiteSpec structural deltas from `ProposedOperation[]` in `packages/impact-analysis/src/blueprint-impact-analyzer.ts`
- [x] T027 [US3] Implement operation-to-adapter impact rules (mapping entity additions to ACF Field Groups, GraphQL schemas, and Astro templates) in `packages/impact-analysis/src/rules/operation-rules.ts`
- [x] T028 [US3] Export updated impact analyzer functions from `packages/impact-analysis/src/index.ts`

**Checkpoint**: Proposals are automatically annotated with itemized blast radius and downstream adapter requirements.

---

## Phase 6: User Story 4 - Diff Integration & Proposal Review Experience (Priority: P2)

**Goal**: Integrate with `@sitespec/diff-engine` and `@sitespec/blueprint-diff` to render side-by-side Current vs. Proposed diffs and enable human review actions (`Approve`, `Reject`, `Request Changes`).

### Tests for User Story 4
- [x] T029 [P] [US4] Integration tests verifying virtual spec computation and semantic diff generation from operations in `packages/refinement-assistant/tests/virtual-diff.test.ts`
- [x] T030 [P] [US4] Unit tests for proposal review lifecycle states (`PENDING_REVIEW`, `APPROVED`, `REJECTED`, `SUPERSEDED`) in `packages/refinement-assistant/tests/review-lifecycle.test.ts`

### Implementation for User Story 4
- [x] T031 [P] [US4] Implement virtual spec generator (applying operations in-memory to clone of baseline SiteSpec without disk mutation) in `packages/refinement-assistant/src/virtual-spec.ts`
- [x] T032 [US4] Implement Diff Bridge invoking `@sitespec/diff-engine` and formatting diff summaries in `packages/refinement-assistant/src/diff-bridge.ts`
- [x] T033 [US4] Implement Proposal Store managing staged proposals in `.sitespec/proposals/<proposalId>.json` in `packages/refinement-assistant/src/proposal-store.ts`
- [x] T034 [US4] Implement Review Workflow handler recording decisions (`APPROVE`, `REJECT`, `REQUEST_CHANGES`) with reviewer feedback in `packages/refinement-assistant/src/review-manager.ts`

**Checkpoint**: Proposals can be visually diffed against current specifications, reviewed, rejected, or queued for application.

---

## Phase 7: User Story 5 - Versioning, Audit Trail & Lineage Traceability (Priority: P2)

**Goal**: Only upon human approval, apply operations deterministically via `approved-change-applier.ts` to create a new revision with complete lineage metadata.

### Tests for User Story 5
- [x] T035 [P] [US5] Integration tests verifying `approved-change-applier` refuses unapproved proposals and correctly applies approved operations in `packages/refinement-assistant/tests/approved-change-applier.test.ts`
- [x] T036 [P] [US5] Lineage traceability tests verifying full bidirectional audit trail in `packages/refinement-assistant/tests/audit-lineage.test.ts`

### Implementation for User Story 5
- [x] T037 [US5] Implement `ApprovedChangeApplier` strictly asserting approval status before mutating artefacts and committing revisions in `packages/refinement-assistant/src/approved-change-applier.ts`
- [x] T038 [US5] Integrate with `@sitespec/version-history` to create next revision tag (e.g. `v1.1.0`) with proposal provenance in `packages/refinement-assistant/src/revision-bridge.ts`
- [x] T039 [US5] Implement `AuditLineageTracker` persisting `RefinementAuditRecord` with prompt, intent, proposalId, reviewer, and resulting revision hash in `packages/refinement-assistant/src/audit-tracker.ts`
- [x] T040 [US5] Implement `RefinementAssistantService` orchestrating the entire lifecycle in `packages/refinement-assistant/src/assistant-service.ts`

**Checkpoint**: Approved proposals deterministically create new version revisions with verified bidirectional lineage.

---

## Phase 8: User Story 6 - CLI & Assistant Workflows (Priority: P3)

**Goal**: Expose interactive and scripted CLI commands (`sitespec refine` and `sitespec proposals`) for terminal workflows.

### Tests for User Story 6
- [x] T041 [P] [US6] CLI command tests for `sitespec refine` and `sitespec proposals (list/show/diff/apply/reject)` in `packages/cli/tests/refine-commands.test.ts`

### Implementation for User Story 6
- [x] T042 [US6] Implement `sitespec refine <prompt>` command with terminal output, impact summary, diff display, and interactive action prompt in `packages/cli/src/commands/refine.ts`
- [x] T043 [US6] Implement `sitespec proposals [list|show|diff|apply|reject]` command suite in `packages/cli/src/commands/proposals.ts`
- [x] T044 [US6] Register refine and proposals commands in `@sitespec/cli` router in `packages/cli/src/index.ts`

**Checkpoint**: Users can execute full refinement workflows interactively from the command line.

---

## Phase 9: Polish & Cross-Cutting Verification

**Purpose**: End-to-end integration verification, documentation, and performance benchmarking.

- [x] T045 [P] Run end-to-end benchmark test suite covering all 5 reference scenarios (`Add Careers`, `Add Locations`, `Make Design Premium`, `Add FAQ`, `Remove Blog`)
- [x] T046 [P] Verify performance budget: < 2.0s for heuristic proposal generation, impact evaluation, and diffing
- [x] T047 [P] Update root README and documentation with refinement assistant architecture and CLI usage
- [x] T048 Run quickstart validation script per `quickstart.md` and verify zero constitutional regressions

---

## Dependencies & Execution Order

```mermaid
graph TD
    Phase1[Phase 1: Setup] --> Phase2[Phase 2: Foundational]
    Phase2 --> US1[Phase 3: US1 Intent Analysis Engine]
    Phase2 --> US2[Phase 4: US2 Change Planning & Operations]
    US1 --> US2
    US2 --> US3[Phase 5: US3 Impact Analysis]
    US2 --> US4[Phase 6: US4 Diff & Review Lifecycle]
    US3 --> US4
    US4 --> US5[Phase 7: US5 Approved Change Applier & Audit Lineage]
    US5 --> US6[Phase 8: US6 CLI Tooling]
    US6 --> Phase9[Phase 9: Polish & E2E Validation]
```

### Critical Path & MVP Milestone
- **MVP (Minimal Viable Path)**: Phase 1 $\to$ Phase 2 $\to$ Phase 3 (Intent) $\to$ Phase 4 (Operations & Rationale). At this milestone, natural language prompts reliably produce structured, rationalized change operations.
- **Full Governance Milestone**: Phase 5 (Impact) $\to$ Phase 6 (Diff & Review) $\to$ Phase 7 (Approved Change Applier) $\to$ Phase 8 (CLI).

