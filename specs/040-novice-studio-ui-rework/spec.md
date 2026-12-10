# Feature Specification: Novice-First Studio UI Rework & Top-Level Project Creation

**Feature Branch**: `040-novice-studio-ui-rework`

**Created**: 2026-12-10

**Status**: Draft

**Input**: User description: "Rework and improve the Studio app UI so it's intuitive for a novice, keeping the 7-stage workflow (Brief, Research, Structure, Design, Build, Review & Approve, Publish) front and center, and making the New Project action button clearly visible at top level instead of buried under the projects dropdown."

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Prominent Top-Level "+ New Project" Flow & Seamless Project Switching (Priority: P1)

From anywhere in SiteSpec Studio, a user sees a prominent **`+ New Project`** button directly in the top header bar next to the active project selector. Clicking it opens a clean, plain-language dialog where they enter a project name (with an editable folder name auto-suggested), click **Create Project**, and are immediately switched into the brand-new project ready to start Stage 1 (**Brief**). Switching between existing projects in the project switcher refreshes the 7-stage Project screen seamlessly.

**Why this priority**: Currently `+ New Project` is buried inside the project switcher dropdown and only switches to the Project tab without actually creating a new project when another project is already open. Worse, switching projects updates the preview shell without refreshing the Project screen.

**Independent Test**: Open Studio with an existing project active, click the visible top-level **`+ New Project`** button in the header without opening the project switcher dropdown, enter `"Harbor Bakery"`, submit, and verify a fresh `sitespec.yaml` is created in a new folder, Studio switches to `"Harbor Bakery"`, and Stage 1 (**Brief**) renders immediately. Then switch back to the original project and confirm the Project screen updates cleanly.

**Acceptance Scenarios**:

1. **Given** any screen in SiteSpec Studio, **When** the user looks at the top header bar, **Then** a primary **`+ New Project`** button is immediately visible at top level beside the project selector (not hidden inside a dropdown).
2. **Given** an existing project is already open, **When** the user clicks **`+ New Project`**, enters a name (and optional folder slug), and confirms, **Then** a new blank research-first project is initialized in its own directory, becomes the active Studio workspace, appears in the project switcher list, and loads Stage 1 (**Brief**) immediately.
3. **Given** multiple projects exist in the workspace, **When** the user selects another project from the project switcher, **Then** both the top header project label and the 7-stage Project screen reload to show the newly selected project's real stages, artefacts, and status.
4. **Given** a user enters a folder name that already contains a `sitespec.yaml` or an empty project name, **Then** the New Project dialog displays a clear inline error without overwriting any existing files.

---

### User Story 2 - Calm, Guided Novice-Friendly 7-Stage Workspace (Priority: P1)

A novice user opening a project experiences a calm, uncluttered 7-stage guided workspace (**Brief → Research → Structure → Design → Build → Review & Approve → Publish**) with plain-English guidance, clear overall progress, clean visual hierarchy, live colour swatches in Design, and **Previous / Next Stage** navigation buttons at the bottom of every stage—without seeing intimidating developer jargon or raw JSON-path syntax (`$.site.audiences[0].name`) cluttering the main flow.

**Why this priority**: Feature `039` delivered exhaustive controls across all 7 stages; without thoughtful visual hierarchy, progressive disclosure, and plain-English guidance, a first-time user can feel overwhelmed by simultaneous form cards and technical paths.

**Independent Test**: Open a newly created project, inspect the 7-stage rail and main workspace on Brief, Research, Structure, Design, Build, Review & Approve, and Publish, verify overall progress and stage helper copy are clear, verify raw JSON-path strings are hidden behind an optional technical toggle or muted detail, verify colour swatches appear alongside Design hex fields, and click **Continue to Research →** to advance cleanly between stages.

**Acceptance Scenarios**:

1. **Given** a project is open in the Project screen, **When** the user views the stage sidebar and header, **Then** they see numbered stages (`1. Brief` through `7. Publish`), a visual overall completion progress bar (`X of 7 stages complete`), and plain-English stage guidance explaining what to complete on the current stage.
2. **Given** the Next Step card points to a field to fill in, **When** a novice reads it, **Then** it uses plain-English labels (e.g. "Tagline", "Business summary") as the primary cue rather than raw JSON-path notation, while preserving accessibility and test hooks.
3. **Given** the user is on the Design stage, **When** they view or adjust semantic colour tokens, **Then** live colour preview swatches and a visual colour-picker control stay synchronized with the hex inputs alongside the live WCAG AA contrast badge.
4. **Given** the user finishes reviewing or editing any stage, **When** they reach the bottom of the stage, **Then** clear **← Previous stage** and **Continue to [Next Stage] →** navigation buttons guide them smoothly through all 7 stages.

---

### User Story 3 - Uncluttered Studio Header & Progressive Disclosure for Advanced/Developer Tools (Priority: P2)

The top Studio shell puts the 7-stage **Project** workflow and **Live Preview** front and center, while grouping technical developer controls (server port badges `:4321`/`:3000`, `Open CMS Admin`, `Logs`, and `CMS Sync & Drift`) cleanly so novices are not overwhelmed by infrastructure controls on first launch—while keeping every existing power-user tab and button accessible in one click.

**Why this priority**: Novices launching `sitespec studio` currently see raw port pills (`Web: :4321`, `CMS: :3000`), `Open CMS Admin`, and `Logs` dominating the top bar before they have even named their audience. Decluttering the top chrome makes the Studio feel like a crafted product rather than a developer debug console.

**Independent Test**: Open Studio in a browser at desktop width (`1280px`), verify the top header prominently shows Brand, Project Switcher, **`+ New Project`**, and a clean **Preview / Servers** control with advanced developer controls tucked cleanly behind a **Developer tools** toggle (or compact secondary group), while all Studio tabs (`Project`, `Live Hub & Preview`, `CMS Sync & Drift`, `Release & Edge Config`) remain cleanly reachable without breaking any existing workflows.

**Acceptance Scenarios**:

1. **Given** a user opens SiteSpec Studio, **When** the top header renders, **Then** the primary actions visible immediately are the active Project Switcher, the prominent **`+ New Project`** button, and a clean **Start/Stop Servers** status control, while secondary developer tools (`CMS Admin`, `Logs`, port readouts) are neatly grouped under a collapsible **Tools** menu.
2. **Given** a power user or test needs `Release & Edge Config`, `Live Hub & Preview`, `CMS Sync & Drift`, or `Logs`, **When** they click the tab or open the Tools menu, **Then** every existing Studio capability works identically to before.
3. **Given** the user opens Studio on a smaller laptop viewport (`1024px`–`1280px`), **When** viewing any of the 7 stages, **Then** cards, grids, and buttons reflow cleanly without horizontal overflow or cramped inputs.

---

### Edge Cases

- **Creating a project with special characters or spaces in the name**: Folder slug derivation MUST sanitize names into safe kebab-case directory names (`"Harbor & Co. Bakery!"` → `harbor-co-bakery`) and prevent path traversal (`..`, `/`, `\`).
- **Creating a project when no project exists yet**: Both the empty-workspace "Start a new project" welcome card AND the top-level **`+ New Project`** header button MUST work cleanly and produce identical research-first projects.
- **Switching projects while an inline Section Editor is open**: Switching projects MUST close any stale section editor and clear unsaved drafts from the previous project so edits can never leak across workspaces.
- **Security invariant preserved**: Every new UI element in `project-panel.client.js` MUST continue using strictly `el(...)` and `textContent` with zero `innerHTML` / `outerHTML` / `insertAdjacentHTML` writes.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: The Studio top header MUST display a prominent, persistent **`+ New Project`** button directly next to the Project Switcher (not buried inside a dropdown).
- **FR-002**: Clicking **`+ New Project`** MUST open a dedicated modal dialog allowing the user to enter a project name and optional folder name (auto-derived in kebab-case, validated against path traversal and collisions), create a fresh blank `research-first` project via a validated backend endpoint (`POST /api/studio/projects/create`), and immediately switch Studio's active workspace to that new project.
- **FR-003**: Switching active projects via the Project Switcher MUST refresh the 7-stage Project screen (`window.SiteSpecProject.refresh()`), reset any open section editor/drafts, and update the header project name.
- **FR-004**: The 7-stage Project screen MUST display numbered stages (`1`–`7`), an overall completion progress bar, plain-English stage helper banners, and bottom **← Previous stage** / **Continue to [Next Stage] →** navigation controls.
- **FR-005**: The **Design** stage MUST include synchronized visual colour swatches / `<input type="color">` pickers alongside every semantic colour token input so novices can pick colours visually while seeing real-time WCAG AA contrast status.
- **FR-006**: The Studio top header MUST declutter engineering chrome by grouping secondary developer actions (`Open CMS Admin`, `Logs`, port details) into a tidy collapsible **Dev Tools** menu while keeping Project switching, **`+ New Project`**, primary tabs, and server status clear and accessible.
- **FR-007**: All visual polish, spacing, typography, focus states, and responsive grid reflows MUST work cleanly at laptop (`1024px`–`1280px`) and desktop viewports while maintaining 100% compatibility with all existing API, panel (`markupWrites === []`), and Playwright E2E tests.

### Key Entities

- **New Project Modal & Workspace Creator**: Top-level creation dialog + `POST /api/studio/projects/create` endpoint initializing a new sibling project directory using `initializeSiteSpec` and switching `orchestrator` to it.
- **Guided Stage Chrome**: Overall progress header, numbered stage rail, stage intro helper copy, and stage-to-stage footer navigation.
- **Visual Design Controls**: Colour picker + hex input pairs with live swatch feedback in the Design stage.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: A user can create a brand-new project from the top-level **`+ New Project`** header button in 2 clicks + typing a name (under 10 seconds), without ever opening the project switcher dropdown or touching the terminal.
- **SC-002**: Switching between two projects in the header immediately updates the 7-stage Project screen to reflect the chosen project's site name, stages, and artefacts with zero page reloads.
- **SC-003**: Every stage (`1. Brief` through `7. Publish`) has plain-English guidance, numbered progress tracking, and clear forward/back stage navigation.
- **SC-004**: 100% of quality gates pass (`pnpm typecheck`, `pnpm build`, `pnpm --dir packages/create-sitespec build`, `pnpm validate:example`, `pnpm test`, `pnpm test:browser`), including `markupWrites === []` and new Playwright E2E coverage for top-level **`+ New Project`** creation and project switching.

## Assumptions

- New projects created via the top-level **`+ New Project`** modal are placed in a clean workspace root folder (defaulting to the parent projects root or `demo-sites/` sibling of the current project, validated to stay safely inside the workspace root with no `..` traversal).
- All existing tab selectors (`.tab-btn[data-tab="deploy"]`, `#tab-project`, `#audit-summary-pill`, `#btn-deploy-action`, etc.) remain intact so all existing workflows and Playwright tests continue passing seamlessly.
