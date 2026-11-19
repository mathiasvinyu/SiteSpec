# Feature Specification: AI Specification Co-Pilot within Studio

**Feature Branch**: `036-studio-ai-copilot`

**Created**: 2026-11-19

**Status**: Draft

**Input**: User description: "Draft the specs for Feature 036: AI Specification Co-Pilot within Studio. An embedded conversational copilot grounded in the active sitespec.yaml schema, component registry, and design system tokens. Generates structured atomic diffs (change proposals), previews before/after changes, and applies mutations with one click and instant canvas HMR."

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Conversational Specification Prompting & Schema Grounding (Priority: P1)

As a site author or developer using SiteSpec Studio, I want to type natural language commands (such as *"Add a 3-tier pricing table above the FAQ section"* or *"Change the headline to highlight enterprise compliance and add an emergency intake badge"*) into an embedded Studio AI Copilot drawer, so that an intelligent assistant grounded in my exact `sitespec.yaml` and registered components can synthesize the precise changes needed.

**Why this priority**: Users should not have to manually craft YAML syntax or remember component schema options when evolving their site structure. Grounding the AI in the live specification ensures hallucination-free suggestions.

**Independent Test**: Can be tested independently by typing a prompt in the Studio Copilot drawer, sending it to `/api/studio/copilot/chat`, and verifying that the copilot returns a structured proposal identifying the target page, section index, and proposed YAML node changes.

**Acceptance Scenarios**:

1. **Given** an active project with a valid `sitespec.yaml`, **When** the user sends a natural language modification prompt in the Copilot drawer, **Then** the copilot combines the user prompt with the current `sitespec.yaml` structure and component registry schema to generate a structured change proposal.
2. **Given** a prompt requesting an unknown component or invalid attribute, **When** the copilot processes the request, **Then** it automatically normalizes the request to the closest valid registry component (e.g. mapping "costs" to `PricingTable`) and explains the mapping in its conversational response.

---

### User Story 2 - Visual Diff Preview & One-Click Proposal Acceptance (Priority: P2)

As a site creator, when the Copilot generates a proposed modification, I want to see a clear side-by-side or unified diff of the changes before anything is saved to disk, and click "Apply Changes" to atomically update `sitespec.yaml` with instant live canvas refresh.

**Why this priority**: Conforms strictly to SiteSpec Constitution Principle VII (*Human Review Before Generation*). Site authors must inspect what will change before disk mutation occurs.

**Independent Test**: Can be tested by generating a proposal, inspecting the returned YAML diff in the Copilot UI, clicking "Apply Changes", verifying that `sitespec.yaml` is updated on disk, and confirming that the preview canvas immediately reloads with the new section.

**Acceptance Scenarios**:

1. **Given** a generated Copilot change proposal, **When** displayed in Studio, **Then** the UI shows a formatted diff highlighting added green lines and removed red lines alongside a concise explanation.
2. **Given** an active diff preview, **When** the user clicks "Apply Changes", **Then** Studio calls `/api/studio/copilot/apply`, mutates `sitespec.yaml` preserving existing comments and formatting, and triggers a canvas soft reload.
3. **Given** the user clicks "Discard", **Then** the proposal is dismissed without modifying the file system.

---

### User Story 3 - Context-Aware Quick Action Chips & Conversation History (Priority: P3)

As a designer exploring layout variations, I want the Copilot drawer to suggest relevant context-aware quick action chips (e.g. *"Switch to Dark Mode Palette"*, *"Add Testimonial Carousel"*, *"Generate Case Study Detail Page"*) and retain recent conversational history within the active Studio session.

**Why this priority**: Accelerates ideation and guides users toward high-impact design system adjustments and component patterns without requiring manual typing.

**Independent Test**: Can be tested by opening the Copilot drawer, clicking a quick action chip, and verifying that the prompt is automatically populated and sent, generating a relevant proposal.

**Acceptance Scenarios**:

1. **Given** the Copilot drawer opened in Studio, **When** the page or component selection changes, **Then** dynamic action chips update to reflect contextually relevant transformations.
2. **Given** an ongoing conversation, **When** the user asks follow-up refinements (e.g. *"Make the button purple and link to /contact"*), **Then** the copilot uses session history to apply the refinement on top of the previous proposal.

---

### Edge Cases

- **AI Service / API Offline or Unconfigured**: When an external LLM key is absent or unreachable, the Copilot falls back gracefully to a deterministic local template synthesis engine (`@sitespec/refinement-assistant`) so users can still generate standard components without failing.
- **Conflicting Concurrent Edits**: If `sitespec.yaml` has been modified externally while a proposal is pending in the Copilot, Studio compares content hashes and warns the user before applying to prevent overwriting third-party edits.
- **Invalid or Malformed AI YAML**: If the AI response contains malformed YAML syntax, the copilot validation gate catches the parse error before showing the diff, re-prompts or corrects the output, and reports a clean error if unresolvable.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: Studio UI MUST feature an embedded slide-out **AI Copilot Drawer** with chat message thread, input box, and quick-action chips.
- **FR-002**: Studio backend MUST provide an endpoint `POST /api/studio/copilot/chat` that accepts a user prompt, active workspace path, and session history, and returns an assistant message with structured proposal payload.
- **FR-003**: The Copilot engine MUST ground prompts in the active `sitespec.yaml` AST, active page slug, and available component registry types.
- **FR-004**: The Copilot engine MUST validate all proposed modifications against the canonical SiteSpec schema before presenting them to the user.
- **FR-005**: Studio UI MUST render a visual diff view comparing the current YAML node against the proposed node with addition/deletion indicators.
- **FR-006**: Studio backend MUST provide an endpoint `POST /api/studio/copilot/apply` to apply the accepted proposal into `sitespec.yaml` using non-destructive AST mutation.
- **FR-007**: Applying a proposal MUST dispatch a live reload event to the preview canvas iframe (`sitespec:studio:reload`) and emit a success toast notification.

### Key Entities *(include if feature involves data)*

- **Copilot Message**: A conversational entry with `id`, `sender` (`user` | `assistant`), `text`, timestamp, and optional `proposal`.
- **Change Proposal**: A structured schema containing `proposalId`, `targetPath`, `operation` (`add_section` | `update_section` | `remove_section` | `modify_token`), `diffHtml` / `diffText`, and `patchValue`.
- **Copilot Session State**: Current conversation messages, active proposed diffs, and context metadata (active project directory, selected component ID).

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: Copilot evaluates prompt and synthesizes a structured diff in $< 800\text{ ms}$ (local synthesis) or $< 2.5\text{ s}$ (LLM stream).
- **SC-002**: 100% of generated proposals pass canonical schema validation prior to user presentation.
- **SC-003**: Applying an accepted proposal updates `sitespec.yaml` and triggers canvas visual update in $< 400\text{ ms}$.
- **SC-004**: Zero syntax corruption or loss of existing unedited properties/comments in `sitespec.yaml`.

## Assumptions

- Studio server has local file access to `sitespec.yaml` in the active workspace.
- Uses `@sitespec/refinement-assistant` and AST mutation routines (`NodeMutator`) as the core deterministic planning backend, with optional external LLM provider integration if keys are provided.
