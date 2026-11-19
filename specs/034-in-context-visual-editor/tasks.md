# Tasks: In-Context Visual Editing & Inspector Binding (Feature 034)

**Input**: Design documents from `/specs/034-in-context-visual-editor/`
**Prerequisites**: `plan.md`, `spec.md`, `research.md`, `data-model.md`, `contracts/`, `quickstart.md`

## Format: `[ID] [P?] [Story] Description`

- **[P]**: Can run in parallel (different files, no dependencies)
- **[Story]**: Which user story this task belongs to (e.g., US1, US2, US3)
- Include exact file paths in descriptions

---

## Phase 1: Setup (Shared Infrastructure)

**Purpose**: Type definitions and foundation for node pointers and bridge protocols

- [ ] T001 Define TypeScript interfaces for NodePointer, InspectorField, CanvasSelectionPayload, and BridgeMessage in `src/studio/types.ts`
- [ ] T002 [P] Configure Vitest test scaffold for node mutation and visual inspection in `tests/unit/node-mutator.test.ts`

---

## Phase 2: Foundational (Blocking Prerequisites)

**Purpose**: Core AST-preserving YAML node reader and mutator that all stories depend on

**⚠️ CRITICAL**: Must be completed before user story tasks can persist or mutate spec data

- [ ] T003 Implement `NodeMutator` with `getNode`, `updateNode`, and `reorderNodes` using `yaml.parseDocument` in `src/studio/node-mutator.ts`
- [ ] T004 Write unit tests verifying non-destructive YAML editing (comment preservation, whitespace preservation, path updating) in `tests/unit/node-mutator.test.ts`
- [ ] T005 [P] Implement HTTP endpoints `POST /api/studio/spec-node/get`, `POST /api/studio/spec-node/update`, and `POST /api/studio/spec-node/reorder` in `src/studio/server.ts`

**Checkpoint**: Foundation ready — YAML AST mutation verified and API endpoints responsive.

---

## Phase 3: User Story 1 - Interactive Canvas Component Inspection (Priority: P1) 🎯 MVP

**Goal**: Hovering over preview canvas highlights component sections with bounding box badges; clicking dispatches a selection event and opens the Studio Inspector Drawer.

**Independent Test**: Load Studio preview, hover over a section to verify outline and badge, click it, and verify that the Inspector Drawer slides in with the section's details.

### Implementation for User Story 1

- [ ] T006 [P] [US1] Instrument Astro component registry templates with `data-sitespec-node`, `data-sitespec-id`, and `data-sitespec-type` in `packages/astro-generator/src/registry/templates/Hero.astro`, `SplitContent.astro`, `FeatureGrid.astro`, `FAQ.astro`, `Stats.astro`, and `ContactForm.astro`
- [ ] T007 [P] [US1] Create the canvas bridge script `src/studio/preview-bridge.js` to handle pointer hovering, section outline overlays, and `postMessage` selection dispatching
- [ ] T008 [US1] Inject the `preview-bridge.js` runtime into the Studio preview canvas iframe and verify parent window listener in `src/studio/server.ts`
- [ ] T009 [US1] Implement the slide-over Inspector Drawer UI panel with breadcrumb display, node metadata, and close/deselect controls in `src/studio/server.ts`
- [ ] T010 [US1] Write automated test verifying canvas selection message handling and Inspector Drawer state in `tests/unit/in-context-inspector.test.ts`

**Checkpoint**: User Story 1 complete! Component sections can be inspected visually from the canvas.

---

## Phase 4: User Story 2 - In-Context Property & Text Editing with Instant Spec Mutation (Priority: P2)

**Goal**: Edit component copy, labels, image URLs, and settings in the Inspector Drawer form and persist directly to `sitespec.yaml` with live preview refresh.

**Independent Test**: Edit the Hero headline in the Inspector Drawer, trigger blur/auto-save, verify `sitespec.yaml` on disk is updated with the exact value, and verify preview updates.

### Implementation for User Story 2

- [ ] T011 [US2] Implement dynamic form field generation inside the Inspector Drawer based on component schema properties (text, textarea, image-url, boolean) in `src/studio/server.ts`
- [ ] T012 [US2] Implement debounced auto-save and blur mutation triggers calling `/api/studio/spec-node/update` in `src/studio/server.ts`
- [ ] T013 [US2] Implement canvas reload dispatch (`sitespec:studio:reload`) and toast feedback upon successful spec update in `src/studio/server.ts`
- [ ] T014 [US2] Write unit and integration tests verifying end-to-end field update from API to `sitespec.yaml` in `tests/unit/in-context-inspector.test.ts`

**Checkpoint**: User Stories 1 & 2 complete! In-context visual editing writes directly to canonical specifications.

---

## Phase 5: User Story 3 - Visual Component Variant & Layout Reordering (Priority: P3)

**Goal**: Switch visual variants and reorder page sections up/down directly from the Inspector Drawer.

**Independent Test**: Change a section's variant dropdown or click "Move Down", and verify the new variant or section order in `sitespec.yaml` and on canvas.

### Implementation for User Story 3

- [ ] T015 [US3] Implement Visual Variant selector dropdown in Inspector Drawer populating registered variants for the active component in `src/studio/server.ts`
- [ ] T016 [US3] Implement "Move Up" and "Move Down" section controls calling `/api/studio/spec-node/reorder` in `src/studio/server.ts`
- [ ] T017 [US3] Write unit tests verifying variant assignment and array reordering in `tests/unit/node-mutator.test.ts`

**Checkpoint**: All user stories complete! Visual inspection, copy editing, variant selection, and layout reordering are fully functional.

---

## Phase 6: Polish & Cross-Cutting Concerns

**Purpose**: System stability, performance, and validation

- [ ] T018 [P] Ensure data-sitespec-* attributes are conditionally excluded or zero-overhead in production build exports in `packages/astro-generator/src/pipeline/03-resolve-routes.ts`
- [ ] T019 [P] Update Studio documentation and shortcuts guide in `docs/studio-guide.md`
- [ ] T020 Run end-to-end quickstart validation per `specs/034-in-context-visual-editor/quickstart.md`

---

## Dependencies & Execution Order

### Phase Dependencies
- **Phase 1 (Setup)**: Can start immediately.
- **Phase 2 (Foundational)**: Depends on Phase 1; BLOCKS all user stories.
- **Phase 3 (US1 - MVP)**: Depends on Phase 2; enables canvas selection.
- **Phase 4 (US2)**: Depends on US1 (requires selected node to edit).
- **Phase 5 (US3)**: Depends on US1 & US2.
- **Phase 6 (Polish)**: Runs after all user stories are complete.

### Parallel Opportunities
- T001, T002 (Phase 1) can run in parallel.
- T006, T007 (US1) can run in parallel.
- T018, T019 (Polish) can run in parallel.
