# Feature Specification: In-Context Visual Editing & Inspector Binding

**Feature Branch**: `034-in-context-visual-editor`

**Created**: 2026-11-19

**Status**: Draft

**Input**: User description: "In-Context Canvas Editing & Click-to-Spec Binding (Spec 034): Enable visual inspection, click-to-edit canvas interaction, postMessage bridge between Studio preview canvas and SiteSpec node definitions, inline property inspection/drawer, and hot spec updates."

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Interactive Canvas Component Inspection (Priority: P1)

As a designer, developer, or content creator previewing a generated website in SiteSpec Studio, I want to hover over and click any rendered component on the live preview canvas to highlight its bounding box and automatically inspect its corresponding specification node in the Studio Inspector Drawer.

**Why this priority**: Directly solves the cognitive friction of searching through complex YAML files to locate which section, component variant, or layout slot is rendering a specific element on screen.

**Independent Test**: Can be tested independently by loading a site in Studio preview, hovering over any section to see an outline overlay, clicking it, and observing the Inspector Drawer open with the correct section type, ID, and schema path displayed.

**Acceptance Scenarios**:

1. **Given** a site rendered inside the Studio preview iframe, **When** the user hovers over a component section, **Then** an interactive focus outline and section badge (e.g., `Hero (hero-1)`) appear above the section.
2. **Given** a hovered component section in the preview iframe, **When** the user clicks on the section, **Then** a selection event is dispatched to Studio, the active component is highlighted with a persistent selection boundary, and the Studio Inspector Drawer opens displaying the section's properties.
3. **Given** an active selection in the Studio preview canvas, **When** the user clicks outside or clicks a "Deselect" control in the Inspector Drawer, **Then** the canvas selection overlay clears and the Inspector Drawer closes or returns to page-level overview.

---

### User Story 2 - In-Context Property & Text Editing with Instant Spec Mutation (Priority: P2)

As a site author using the Studio Inspector Drawer, I want to edit component copy, call-to-action labels, image references, and design variant tokens directly within form inputs, and have those changes mutate the active `sitespec.yaml` file in real time while triggering instant canvas refresh.

**Why this priority**: Eliminates manual text editing and file saving outside the Studio, fulfilling the vision of a unified visual and specification-first authoring environment.

**Independent Test**: Can be tested by selecting a component in the canvas, updating its headline in the Inspector input field, saving/blurring the field, verifying that `sitespec.yaml` is updated on disk with the exact change without reordering or corrupting formatting, and observing the live preview update.

**Acceptance Scenarios**:

1. **Given** a component selected in the Inspector Drawer, **When** the user edits a text field (e.g., `title`, `subtitle`, `cta.label`), **Then** the Inspector validates the input against the component's schema definition.
2. **Given** valid field modifications in the Inspector Drawer, **When** the user submits or blurs the input (with auto-save), **Then** the Studio server updates the target YAML node in `sitespec.yaml` preserving file structure and comments.
3. **Given** a successful spec update, **When** the change is written, **Then** the Studio orchestrator signals the live preview canvas to reload or hot-swap content without a full dev server restart.

---

### User Story 3 - Visual Component Variant & Layout Reordering (Priority: P3)

As a site builder, I want to switch visual variants of a component (e.g. from `split-content: side-by-side` to `split-content: card-grid`) from a visual dropdown in the Inspector Drawer, and reorder sections on a page using simple move-up/move-down controls.

**Why this priority**: Empowers non-technical stakeholders and rapid prototypers to experiment with layout composition without touching syntax.

**Independent Test**: Can be tested by selecting a section, clicking "Move Down", verifying that `sitespec.yaml` reflects the new section array order, and confirming that the canvas renders the sections in the new order.

**Acceptance Scenarios**:

1. **Given** a selected section in the Inspector Drawer, **When** the user selects an alternative variant from the Variant Selector dropdown, **Then** the section's variant property in `sitespec.yaml` updates to the chosen variant.
2. **Given** a list of page sections in the Inspector Drawer or section tree, **When** the user clicks "Move Up" or "Move Down", **Then** the order of items in `pages[slug].sections` is adjusted accordingly and saved.

---

### Edge Cases

- **Nested Dynamic Elements**: When clicking deep children within a section (e.g., a button inside a card inside a grid), the inspector selects the closest declared SiteSpec node while highlighting the specific child context in breadcrumbs (`pages.home.sections[2] > feature-card[0]`).
- **Unsaved Conflicts / External Edits**: If an external editor modifies `sitespec.yaml` while the Inspector Drawer is open, the Studio detects the file change timestamp, warns the user, and prompts to reload the latest values rather than overwriting blind.
- **Missing or Invalid Node Paths**: If a component on canvas references a node path that was deleted or altered, clicking it displays a graceful warning toast ("Component node not found in specification") rather than crashing the Studio UI.
- **Cross-Origin / Standalone Dev Servers**: When the preview canvas runs on a separate port or domain during dev orchestration, the postMessage bridge uses origin verification and protocol handshakes to prevent security warnings or failed message deliveries.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: The generator templates MUST emit canonical data attributes (`data-sitespec-node`, `data-sitespec-id`, `data-sitespec-type`) on top-level component sections during development/studio builds.
- **FR-002**: The Studio preview canvas MUST inject or bundle an interactive runtime bridge script that listens to pointer movements, renders overlay bounding boxes, and communicates element selection to the Studio parent window via `window.postMessage`.
- **FR-003**: The Studio UI MUST provide an expandable Inspector Drawer panel that displays the selected component's breadcrumb path, schema properties, editable fields, and available visual variants.
- **FR-004**: The Studio backend MUST provide an API endpoint (`/api/studio/spec-node/update`) to atomically patch a specific path in `sitespec.yaml` while preserving file formatting, indentation, and structure.
- **FR-005**: The Studio backend MUST provide an API endpoint (`/api/studio/spec-node/reorder`) to reorder sibling sections within any page definition.
- **FR-006**: The Inspector Drawer MUST validate edited values against the Canonical SiteSpec schema before persisting changes to disk.
- **FR-007**: The system MUST emit an event or trigger live preview synchronization upon successful node mutation so the preview canvas reflects the changes immediately.

### Key Entities *(include if feature involves data)*

- **SiteSpec Node Pointer**: An addressing path syntax (e.g., `pages.home.sections.hero-1` or `pages[0].sections[2]`) that uniquely identifies a component instance in the canonical specification tree.
- **Inspector Field Definition**: A schema-derived representation of an editable property (e.g., string, boolean, select, image url, action button) with label, validation rules, and current value.
- **Canvas Selection State**: An active interaction record storing selected element ID, node pointer, bounding client rect dimensions, and parent page slug.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: Clicking any component in the preview canvas opens the Inspector Drawer with correct node data loaded in $< 100\text{ ms}$.
- **SC-002**: Applying a text edit or variant switch updates `sitespec.yaml` and triggers canvas visual update in $< 500\text{ ms}$ without requiring manual page reload.
- **SC-003**: 100% of standard core component registry templates (Hero, CTA, FeatureGrid, SplitContent, FAQ, Stats, ContactForm, PricingTable, TeamGrid) support in-context node selection and inspection.
- **SC-004**: Zero syntax corruption or loss of existing unedited properties when updating arbitrary nodes in `sitespec.yaml`.

## Assumptions

- Target environment is modern evergreen desktop browsers running the local Studio server (`http://localhost:8979` or user-defined port).
- The preview canvas runs the local development preview server (e.g. Astro dev or Next.js dev) orchestrated by `ProcessOrchestrator`.
- Data attribute injection (`data-sitespec-*`) is enabled in development mode and stripped in production export builds to maintain zero runtime bloat.
