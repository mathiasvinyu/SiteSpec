# Tasks: Blueprint Visualizer v1

**Input**: Design documents from `/specs/002-blueprint-visualizer-v1/`
**Prerequisites**: [plan.md](./plan.md) (required), [spec.md](./spec.md) (required), [research.md](./research.md), [data-model.md](./data-model.md), [contracts/visualizer-contracts.md](./contracts/visualizer-contracts.md)

**Organization**: Tasks are structured as vertical slices organized around the user stories and epics, delivering progressive visibility first, then interactive exploration, traceability, and governance sign-off.

## Format: `- [ ] [ID] [P?] [Story] Description with file path`

- **[P]**: Can run in parallel (different files, no dependencies)
- **[Story]**: User story identifier mapping to spec.md (US1: Architecture & Sitemap, US2: Content Model, US3: Traceability & SiteSpec, US4: Design System, US5: Governance & Approval)
- File paths are explicitly designated within `packages/*` or root configurations.

---

## Phase 1: Setup (Shared Infrastructure & Foundation Packages)

**Purpose**: Initialize the 5 core monorepo packages, shared TypeScript configurations, and base exports.

- [X] T001 Initialize package structure and manifest for `packages/visualization-core/package.json`
- [X] T002 [P] Initialize package structure and manifest for `packages/tree-renderer/package.json`
- [X] T003 [P] Initialize package structure and manifest for `packages/graph-renderer/package.json`
- [X] T004 [P] Initialize package structure and manifest for `packages/sitespec-explorer/package.json`
- [X] T005 [P] Initialize package structure and manifest for `packages/blueprint-visualizer/package.json`
- [X] T006 Configure workspace build and tsconfig references in `tsconfig.json` and root `package.json`

---

## Phase 2: Foundational (Core Visualization Engine & Shell)

**Purpose**: Core data models, rendering abstractions, blueprint loader, and unified shell layout that all visual viewers depend upon.

**⚠️ CRITICAL**: Must be completed before viewer implementation can proceed.

- [X] T007 Define visualization types, tree/graph nodes, and edge models in `packages/visualization-core/src/types.ts`
- [X] T008 [P] Implement base renderer abstraction interfaces and viewport transforms in `packages/visualization-core/src/renderer.ts`
- [X] T009 [P] Implement styling tokens, theme definitions, and badge helpers in `packages/visualization-core/src/theme.ts`
- [X] T010 Implement multi-blueprint loader service supporting YAML/JSON ingestion in `packages/blueprint-visualizer/src/loader.ts`
- [X] T011 Implement unified visualizer shell with responsive sidebar, breadcrumbs, and view mode selector in `packages/blueprint-visualizer/src/shell/shell.ts`
- [X] T012 Implement registry for pluggable blueprint viewers in `packages/blueprint-visualizer/src/registry.ts`

**Checkpoint**: Core foundation ready — vertical viewer slices can now be built and tested.

---

## Phase 3: User Story 1 - Review Site Architecture & Navigation (Priority: P1) 🎯 MVP

**Goal**: Deliver the sitemap tree renderer, hierarchical navigation explorer, and page detail inspector so users can visually review site structures.

**Independent Test**: Load an Architecture Blueprint into the visualizer, toggle between Sitemap Tree and Navigation hierarchy views, expand/collapse page nodes, and verify path routes and badge states.

### Implementation for User Story 1

- [X] T013 [P] [US1] Implement hierarchical tree layout calculation engine in `packages/tree-renderer/src/layout.ts`
- [X] T014 [P] [US1] Implement SVG/HTML tree renderer for interactive node expansion in `packages/tree-renderer/src/tree-renderer.ts`
- [X] T015 [US1] Implement Architecture Blueprint parser and tree adapter in `packages/sitespec-explorer/src/architecture/adapter.ts`
- [X] T016 [US1] Create interactive sitemap explorer component with parent/child badges in `packages/sitespec-explorer/src/architecture/sitemap-viewer.ts`
- [X] T017 [P] [US1] Create primary, footer, and secondary navigation hierarchy viewer in `packages/sitespec-explorer/src/architecture/navigation-viewer.ts`
- [X] T018 [US1] Create page detail inspection panel for templates, routes, and metadata in `packages/sitespec-explorer/src/architecture/page-detail-panel.ts`
- [X] T019 [US1] Unit and snapshot tests for tree layout and architecture rendering in `packages/tree-renderer/tests/tree-renderer.test.ts`

**Checkpoint**: Architecture and Navigation review is fully functional and testable independently.

---

## Phase 4: Business Context & User Journeys (Priority: P1 Companion)

**Goal**: Visualize high-level business profile context and behavioral user journeys to validate user intent and conversion funnels.

**Independent Test**: Load a Business Profile and Architecture Blueprint, view strategic cards (offerings, target audiences, differentiators), and inspect directional journey flowcharts.

- [X] T020 [P] [US1] Implement Business Summary, audience, and goals cards in `packages/sitespec-explorer/src/business/business-viewer.ts`
- [X] T021 [P] [US1] Implement service catalog, differentiators, and locations cards in `packages/sitespec-explorer/src/business/offerings-viewer.ts`
- [X] T022 [US1] Implement DAG directional flow layout for user journeys in `packages/graph-renderer/src/dag-layout.ts`
- [X] T023 [US1] Implement User Journey viewer rendering entry points, step transitions, and conversion CTAs in `packages/sitespec-explorer/src/journey/journey-viewer.ts`
- [X] T024 [US1] Unit tests for business cards and journey flow rendering in `packages/sitespec-explorer/tests/business-journey.test.ts`

---

## Phase 5: User Story 2 - Content Model & Entity Explorer (Priority: P2)

**Goal**: Deliver interactive entity-relationship explorer and taxonomy viewer to validate content models without reading raw schema definitions.

**Independent Test**: Load a Content Model Blueprint, view entity nodes with connected relation links (1:1, 1:N, N:M), click an entity to view fields/types, and filter by taxonomies.

### Implementation for User Story 2

- [X] T025 [P] [US2] Implement orthogonal graph layout and cycle detection for entity relations in `packages/graph-renderer/src/entity-layout.ts`
- [X] T026 [P] [US2] Implement interactive SVG/HTML relational graph renderer in `packages/graph-renderer/src/graph-renderer.ts`
- [X] T027 [US2] Implement Content Model parser and entity graph adapter in `packages/sitespec-explorer/src/content/adapter.ts`
- [X] T028 [US2] Create Content Entity Explorer and relationship diagram view in `packages/sitespec-explorer/src/content/entity-explorer.ts`
- [X] T029 [P] [US2] Create Entity schema field inspection drawer in `packages/sitespec-explorer/src/content/field-viewer.ts`
- [X] T030 [P] [US2] Create Taxonomy & classification explorer (categories, tags) in `packages/sitespec-explorer/src/content/taxonomy-viewer.ts`
- [X] T031 [US2] Unit tests for entity-relationship layout and cycle detection in `packages/graph-renderer/tests/entity-graph.test.ts`

**Checkpoint**: Content Model exploration and relationship graphs are fully functional and testable independently.

---

## Phase 6: User Story 4 - Brand & Design System Viewer (Priority: P4)

**Goal**: Deliver visual inspection of brand personality, color palettes, typography scales, spacing tokens, and component guidance with accessibility contrast checks.

**Independent Test**: Load a Design System Blueprint and verify that token swatches (color chips, typography specimens, spacing proportions) and WCAG contrast indicators render accurately.

### Implementation for User Story 4

- [X] T032 [P] [US4] Implement Brand Personality and aesthetic attributes viewer in `packages/sitespec-explorer/src/design/brand-viewer.ts`
- [X] T033 [P] [US4] Implement Color Palette swatch grid with semantic roles and WCAG contrast badges in `packages/sitespec-explorer/src/design/palette-viewer.ts`
- [X] T034 [P] [US4] Implement Typography scale specimen viewer in `packages/sitespec-explorer/src/design/typography-viewer.ts`
- [X] T035 [P] [US4] Implement Spacing, border radius, and elevation shadow preview cards in `packages/sitespec-explorer/src/design/tokens-viewer.ts`
- [X] T036 [US4] Implement Component guidance view (Hero, CTA, Form, Card visual layout rules) in `packages/sitespec-explorer/src/design/component-guidance-viewer.ts`
- [X] T037 [US4] Unit tests for design token swatch generation and contrast calculation in `packages/sitespec-explorer/tests/design-viewer.test.ts`

**Checkpoint**: Design system and token visualizer is complete and testable independently.

---

## Phase 7: User Story 3 - SiteSpec Explorer & Traceability Engine (Priority: P3)

**Goal**: Deliver complete visual exploration of the compiled SiteSpec document with backward lineage tracking to upstream business goals and blueprints.

**Independent Test**: Load a compiled SiteSpec YAML, inspect assembled pages, sections, and component contracts, and trace any section's lineage backwards to upstream business objectives.

### Implementation for User Story 3

- [X] T038 [P] [US3] Implement compiled SiteSpec tree and section explorer in `packages/sitespec-explorer/src/sitespec/sitespec-viewer.ts`
- [X] T039 [P] [US3] Implement component contract and entity reference inspector in `packages/sitespec-explorer/src/sitespec/contract-inspector.ts`
- [X] T040 [US3] Implement Traceability Graph indexing engine linking Business Goal → Page → Entity → SiteSpec Section in `packages/visualization-core/src/traceability.ts`
- [X] T041 [US3] Create visual Lineage Traceability path renderer in `packages/sitespec-explorer/src/traceability/lineage-viewer.ts`
- [X] T042 [US3] Implement orphaned/unlinked element detection and confidence indicator in `packages/sitespec-explorer/src/traceability/orphan-detector.ts`
- [X] T043 [US3] Unit and integration tests for lineage mapping and traceability traversal in `packages/sitespec-explorer/tests/traceability.test.ts`

**Checkpoint**: SiteSpec exploration and full governance traceability are complete and verifiable.

---

## Phase 8: User Story 5 - Governance Review, Validation & Approval Mode (Priority: P5)

**Goal**: Deliver validation indicator panels, completeness scoring, and an audit-ready approval sign-off manifest workflow.

**Independent Test**: Load a multi-blueprint project with missing fields or warnings, inspect completeness scores, and sign an approval manifest that exports a tamper-evident JSON signature.

### Implementation for User Story 5

- [X] T044 [P] [US5] Implement Blueprint Validation & Completeness scoring engine in `packages/blueprint-visualizer/src/governance/validator.ts`
- [X] T045 [P] [US5] Create Governance Dashboard showing Draft/Review/Approved status and facet completeness in `packages/blueprint-visualizer/src/governance/governance-dashboard.ts`
- [X] T046 [US5] Create Warning, Error, and Recommendation diagnostic viewer in `packages/blueprint-visualizer/src/governance/diagnostic-viewer.ts`
- [X] T047 [US5] Implement read-only Review & Approval Mode with checklist sign-off in `packages/blueprint-visualizer/src/governance/approval-workflow.ts`
- [X] T048 [US5] Implement canonical `approval-manifest.json` signer and exporter in `packages/blueprint-visualizer/src/governance/manifest-signer.ts`
- [X] T049 [US5] Unit tests for governance scoring and approval signature generation in `packages/blueprint-visualizer/tests/governance.test.ts`

**Checkpoint**: Governance review and approval workflow is fully operational.

---

## Phase 9: CLI Integration & Portable Bundle Export

**Purpose**: Wire the visualizer into the `@sitespec/core` CLI for live preview serving and offline standalone HTML generation.

- [X] T050 Integrate `sitespec visualize <path>` command into the CLI in `src/cli/sitespec.ts`
- [X] T051 Implement standalone, single-file HTML bundle exporter with embedded SVG assets in `packages/blueprint-visualizer/src/export/bundle-exporter.ts`
- [X] T052 Add `sitespec visualize export <path> --out <file>` CLI subcommand in `src/cli/sitespec.ts`
- [X] T053 Integration tests for CLI visualization commands and bundle export in `tests/cli-visualizer.test.ts`

---

## Phase 10: Performance, Scale & Polish

**Purpose**: Virtualization for enterprise blueprints, global search/filter, and accessibility hardening.

- [X] T054 [P] Implement DOM/SVG node viewport virtualization for large sitemaps (500+ pages) in `packages/tree-renderer/src/virtualizer.ts`
- [X] T055 [P] Implement graph clustering and level-of-detail viewport zoom in `packages/graph-renderer/src/clustering.ts`
- [X] T056 Implement cross-blueprint instant search and filter bar in `packages/blueprint-visualizer/src/shell/search.ts`
- [X] T057 [P] Accessibility validation: keyboard navigation shortcuts and WCAG contrast check enforcement across all views
- [X] T058 Large-scale stress test (500 pages, 100 entities layout under 2 seconds) in `tests/stress-visualizer.test.ts`
- [X] T059 Run end-to-end walkthrough per [quickstart.md](./quickstart.md) and verify zero console errors

---

## Dependencies & Execution Order

### Phase Dependencies
1. **Setup (Phase 1)**: Can start immediately.
2. **Foundational (Phase 2)**: Depends on Phase 1; blocks all viewer implementations.
3. **Architecture & Sitemap (Phase 3 - US1)**: Depends on Phase 2; establishes MVP.
4. **Business & Journeys (Phase 4 - US1 Companion)**: Depends on Phase 2 and Phase 3 layout concepts.
5. **Content Model (Phase 5 - US2)**: Depends on Phase 2; can proceed in parallel with Phase 3/4.
6. **Design System (Phase 6 - US4)**: Depends on Phase 2; can proceed in parallel.
7. **SiteSpec & Traceability (Phase 7 - US3)**: Depends on Phases 3, 4, 5, 6 domain adapters.
8. **Governance & Approval (Phase 8 - US5)**: Depends on Phase 7 validation states.
9. **CLI & Bundler (Phase 9)**: Depends on Phase 8.
10. **Scale & Polish (Phase 10)**: Final phase across all components.

### Parallel Execution Opportunities
- Tasks marked `[P]` across `packages/tree-renderer`, `packages/graph-renderer`, and `packages/sitespec-explorer` have separate files and can run concurrently.
- User Story 2 (Content Model) and User Story 4 (Design System) can be implemented in parallel once Foundational Phase 2 is complete.

---

## Implementation Strategy: MVP First

1. **Step 1**: Complete Phase 1 (Setup) and Phase 2 (Foundational Engine & Shell).
2. **Step 2**: Implement Phase 3 (User Story 1: Architecture Sitemap Tree & Navigation Explorer).
3. **Step 3 - MVP Verification**: Launch `sitespec visualize examples/veridian-peak-advisory.sitespec.yaml` and verify that the interactive sitemap tree renders completely without raw YAML inspection.
4. **Step 4**: Progressively deliver Phases 4-8 (Business, Content Model, Design Tokens, Traceability, Governance) to achieve the complete human-facing review platform.

