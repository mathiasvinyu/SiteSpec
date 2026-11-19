# Tasks: AI Specification Co-Pilot within Studio (Feature 036)

**Input**: Design documents from `/specs/036-studio-ai-copilot/`
**Prerequisites**: `plan.md`, `spec.md`, `research.md`, `data-model.md`, `contracts/`, `quickstart.md`

## Format: `[ID] [P?] [Story] Description`

- **[P]**: Can run in parallel (different files, no dependencies)
- **[Story]**: Which user story this task belongs to (e.g., US1, US2, US3)
- Include exact file paths in descriptions

---

## Phase 1: Setup (Shared Infrastructure)

**Purpose**: Type definitions and test harness for Copilot messages, proposals, and diffs

- [ ] T001 Define TypeScript interfaces for CopilotMessage, CopilotChangeProposal, CopilotChatRequest, and CopilotApplyRequest in `src/studio/types.ts`
- [ ] T002 [P] Create test scaffold for Copilot intent parsing and proposal generation in `tests/unit/studio-copilot.test.ts`

---

## Phase 2: Foundational (Blocking Prerequisites)

**Purpose**: Core Copilot engine parsing natural language intent into valid SiteSpec AST proposals and calculating unified diffs

**⚠️ CRITICAL**: Must be completed before chat endpoints or UI diff components can function

- [ ] T003 Implement `StudioCopilotEngine` with `processMessage` and `calculateDiff` in `src/studio/copilot-engine.ts`
- [ ] T004 Write unit tests verifying intent parsing (PricingTable, FAQ, CTA, Palette modification) and unified line diff formatting in `tests/unit/studio-copilot.test.ts`
- [ ] T005 [P] Implement HTTP endpoint `POST /api/studio/copilot/chat` in `src/studio/server.ts`

**Checkpoint**: Foundation ready — Copilot engine parses prompts and emits validated change proposals.

---

## Phase 3: User Story 1 - Conversational Specification Prompting & Schema Grounding (Priority: P1) 🎯 MVP

**Goal**: Studio Copilot drawer processes user prompt, grounds it in active `sitespec.yaml`, and responds with conversational message and proposal metadata.

**Independent Test**: Send prompt "Add a 3-tier pricing table", verify response contains synthesized `PricingTable` component structure and target path `pages.home.sections`.

### Implementation for User Story 1

- [ ] T006 [US1] Implement intent pattern normalizers for standard section types (PricingTable, FAQ, Testimonials, ContactForm, FeatureGrid) in `src/studio/copilot-engine.ts`
- [ ] T007 [US1] Create the slide-out Copilot Drawer UI panel with message feed, input box, and trigger button in `src/studio/server.ts`
- [ ] T008 [US1] Implement chat submission handling with asynchronous fetch to `/api/studio/copilot/chat` and message bubble rendering in `src/studio/server.ts`
- [ ] T009 [US1] Write automated test verifying chat API response format and proposal structure in `tests/unit/studio-copilot.test.ts`

**Checkpoint**: User Story 1 complete! Copilot responds conversationally with structured proposals.

---

## Phase 4: User Story 2 - Visual Diff Preview & One-Click Proposal Acceptance (Priority: P2)

**Goal**: Visual before/after diff card rendered inside Copilot chat, and one-click "Apply Changes" that mutates `sitespec.yaml` non-destructively and triggers live preview reload.

**Independent Test**: Click "Apply Changes" on diff card, verify `sitespec.yaml` on disk is updated with the new section, and verify live preview canvas reloads.

### Implementation for User Story 2

- [ ] T010 [US2] Implement visual diff card rendering with color-coded additions (+ green) and deletions (- red) in `src/studio/server.ts`
- [ ] T011 [US2] Implement `applyProposal` in `src/studio/copilot-engine.ts` using `NodeMutator` to append or patch `sitespec.yaml` non-destructively
- [ ] T012 [US2] Implement HTTP endpoint `POST /api/studio/copilot/apply` with live preview reload dispatch in `src/studio/server.ts`
- [ ] T013 [US2] Write unit and integration tests verifying non-destructive AST proposal application in `tests/unit/studio-copilot.test.ts`

**Checkpoint**: User Stories 1 & 2 complete! AI suggestions can be reviewed as visual diffs and applied to disk in one click.

---

## Phase 5: User Story 3 - Context-Aware Quick Action Chips & Conversation History (Priority: P3)

**Goal**: Dynamic action chips rendered beneath assistant messages and multi-turn session refinement history.

**Independent Test**: Click a quick action chip (e.g. "Add Testimonials"), verify prompt is submitted and proposal diff is generated.

### Implementation for User Story 3

- [ ] T014 [US3] Implement dynamic quick-action chip generator based on current page sections in `src/studio/copilot-engine.ts`
- [ ] T015 [US3] Render clickable quick-action chips in Copilot chat UI that auto-populate and trigger the prompt in `src/studio/server.ts`
- [ ] T016 [US3] Write integration test verifying multi-turn prompt refinement in `tests/unit/studio-copilot.test.ts`

**Checkpoint**: All user stories complete! Conversational prompting, visual diffs, one-click application, and quick-action chips are fully functional.

---

## Phase 6: Polish & Cross-Cutting Concerns

**Purpose**: System stability, performance, and validation

- [ ] T017 [P] Add Studio Copilot usage guide and keyboard shortcuts to `docs/studio-guide.md`
- [ ] T018 Run end-to-end quickstart validation per `specs/036-studio-ai-copilot/quickstart.md`

---

## Dependencies & Execution Order

### Phase Dependencies
- **Phase 1 (Setup)**: Can start immediately.
- **Phase 2 (Foundational)**: Depends on Phase 1; BLOCKS all user stories.
- **Phase 3 (US1 - MVP)**: Depends on Phase 2; enables conversational prompting.
- **Phase 4 (US2)**: Depends on US1 (requires proposal to render diff and apply).
- **Phase 5 (US3)**: Depends on US1 & US2.
- **Phase 6 (Polish)**: Runs after all user stories are complete.

### Parallel Opportunities
- T001, T002 (Phase 1) can run in parallel.
- T005 (Phase 2) can run in parallel with T003/T004.
- T017 (Polish) can run in parallel with T018.
