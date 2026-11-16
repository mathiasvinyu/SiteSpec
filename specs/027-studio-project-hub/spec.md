# Feature Specification: 027 Studio Project Hub & AI Workspace Orchestrator

**Feature Branch**: `feature/027-studio-project-hub`

**Created**: 2026-11-16

**Status**: Draft

**Input**: User description: "Seamless experience when a site is created via Studio, preview in web and access CMS for content changes without running pnpm in terminal, plus adopt key learnings from UltimaPress (AGENTS.md / CLAUDE.md blueprint emissions and in-studio AI natural language refinement)."

---

## Mission Alignment & Strategic Context

SiteSpec Constitution Principles **I (Specification First)**, **XIV (Automation With Human Oversight)**, and **Developer Experience** dictate that users and AI agents must have a frictionless, zero-terminal loop for conceiving, previewing, and refining digital web properties. 

While SiteSpec already generates deterministic Astro frontends and Payload CMS monorepos, users were previously forced to manage terminal tabs, shell processes, and manual directory switches. Furthermore, learning from competitive projects like UltimaPress, AI coding assistants (Claude Code, Antigravity, Cursor) require an explicit repository blueprint (`CLAUDE.md` / `AGENTS.md`) at the workspace root to ensure they edit the canonical specification first before generating code.

This feature introduces the **SiteSpec Studio Project Hub**: a unified visual dashboard with in-process server orchestration (Astro + Payload CMS), responsive side-by-side preview with direct CMS admin launch, automated `AGENTS.md`/`CLAUDE.md` scaffolding, and an in-Studio natural language refinement bar.

---

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Studio Project Hub & Zero-Terminal Server Orchestration (Priority: P1)

As a creator or developer running `sitespec studio`, I want the Studio to detect existing headless workspace projects (e.g. `my-headless-corp`, `my-demo-site`) and allow me to start and stop both the Astro frontend (`apps/web`) and Payload CMS (`apps/cms`) servers with a single click, so that I never have to manually juggle terminal sessions or remember pnpm commands.

**Why this priority**: Eliminates the most painful developer friction point—running and interrupting parallel shell processes across workspace subdirectories.

**Independent Test**: Run `sitespec studio`, select `my-headless-corp`, click "Start Dev Servers" in the UI, and verify both `http://localhost:4321` and `http://localhost:3000` become active with live status indicators without any terminal interaction.

**Acceptance Scenarios**:
1. **Given** an existing headless workspace directory, **When** Studio opens the workspace, **Then** it presents the Project Hub dashboard showing the workspace name, archetype, and dev server status (`Stopped`).
2. **Given** dev servers are stopped, **When** the user clicks "Start Servers", **Then** the Studio backend spawns the Astro and Next/Payload processes in the background, updates their state to `Running`, and displays live port links.
3. **Given** dev servers are running, **When** the user clicks "Stop Servers", **Then** the processes are terminated cleanly without leaving orphaned child processes on ports 4321 or 3000.

---

### User Story 2 - One-Click Preview & Seamless CMS Admin Access (Priority: P2)

As a site builder, I want to preview the running website directly within a responsive viewport frame (Desktop, Tablet, Mobile) in Studio and have a dedicated one-click button to jump directly into the Payload CMS admin panel (`/admin`), so that I can edit content and view results in real time.

**Why this priority**: Connects the headless CMS back-office directly to the consumer-facing frontend in a single integrated workflow.

**Independent Test**: With servers running, open the Studio Preview tab to view `http://localhost:4321` in a responsive device iframe, then click "Open CMS Admin" to launch `http://localhost:3000/admin` in a new browser tab.

**Acceptance Scenarios**:
1. **Given** servers are running, **When** viewing the Project Hub, **Then** an embedded live iframe previews the website with viewport toggles (Desktop 1280px, Tablet 768px, Mobile 375px).
2. **Given** servers are running, **When** clicking "Edit Content in CMS", **Then** the browser opens the Payload CMS admin interface in a new tab.

---

### User Story 3 - Agent Blueprint Scaffolding (`CLAUDE.md` & `AGENTS.md`) (Priority: P3)

As a developer using AI coding tools (Claude Code, Antigravity, Cursor), I want every workspace spun by SiteSpec to include a standardized `AGENTS.md` and `CLAUDE.md` file, so that any AI assistant instantly understands the `sitespec.yaml` schema, file architecture, and rule: "Edit the specification first, then generate".

**Why this priority**: Directly steals and improves upon UltimaPress's strongest architectural advantage, ensuring any AI assistant working on a SiteSpec project respects constitutional governance and deterministic generation.

**Independent Test**: Spin a new workspace with `sitespec spin test-project --cms payload` and verify `AGENTS.md` and `CLAUDE.md` are emitted at the root of `test-project` with accurate architecture descriptions and execution guides.

**Acceptance Scenarios**:
1. **Given** a new workspace generation, **When** `spinHeadlessWorkspace` executes, **Then** both `AGENTS.md` and `CLAUDE.md` are created at the project root.
2. **Given** an existing workspace without agent docs, **When** opened via Studio Project Hub, **Then** Studio offers a one-click button or auto-heals missing `AGENTS.md` / `CLAUDE.md` files.

---

### User Story 4 - In-Studio Natural Language Refinement Bar (Priority: P4)

As a creator in SiteSpec Studio, I want a "Refine with AI" input bar where I can describe changes in natural language (e.g., "Add an FAQ section with 4 questions and a pricing table"), have SiteSpec's `change-planner` propose the structured delta to `sitespec.yaml`, and recompile the project upon approval.

**Why this priority**: Bridges visual creation and conversational AI, giving users the "no-plugin, just describe what you want" power of UltimaPress with the safety and rigor of SiteSpec specifications.

**Independent Test**: In Studio Project Hub, enter a refinement prompt, verify the change proposal appears with impacted entities, and click "Apply" to update `sitespec.yaml`.

**Acceptance Scenarios**:
1. **Given** an active project in Studio, **When** entering a prompt in the Refine bar, **Then** `/api/refine` invokes the change-planner to create a structured proposal.
2. **Given** a generated proposal, **When** the user clicks "Approve & Apply", **Then** `sitespec.yaml` is updated and project files are regenerated.

---

## Edge Cases

- **Port Conflicts**: What happens when port 4321 or 3000 is already in use by another process? Studio MUST detect the conflict, display a friendly warning, and allow changing the ports or terminating the conflicting process.
- **Process Termination on Studio Exit**: What happens when the Studio process itself is closed or receives `SIGINT`? Studio MUST intercept exit signals and cleanly kill all spawned child servers (Astro and Payload) so no zombie processes remain.
- **Missing `node_modules`**: What happens if a user opens a project in Studio where `pnpm install` hasn't been run? Studio MUST detect missing dependencies and provide a one-click "Install Dependencies" action before attempting to start servers.

---

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: Studio server MUST expose API endpoints for process lifecycle management:
  - `POST /api/orchestrator/start`: Start `apps/web` and/or `apps/cms`.
  - `POST /api/orchestrator/stop`: Terminate active servers cleanly.
  - `GET /api/orchestrator/status`: Query PID, port, uptime, and stdout/stderr logs.
- **FR-002**: Studio server MUST cleanly kill all child processes when the Studio server shuts down.
- **FR-003**: Studio UI MUST support dual modes:
  - **Wizard Mode**: Guided step-by-step discovery when creating a new site.
  - **Project Hub Mode**: Dashboard when an existing workspace directory is opened or created.
- **FR-004**: Studio UI MUST feature an embedded responsive preview container with Desktop (1280px), Tablet (768px), and Mobile (375px) breakpoints.
- **FR-005**: Studio UI MUST include prominent action buttons to open Web Preview (`http://localhost:4321`) and Payload CMS Admin (`http://localhost:3000/admin`).
- **FR-006**: `spinHeadlessWorkspace` and `sitespec spin` MUST scaffold `AGENTS.md` and `CLAUDE.md` in the project root containing project architecture, command references, and specification-first rules.
- **FR-007**: Studio UI MUST include an AI Refinement input bar backed by `POST /api/refine` utilizing the `change-planner` package.

---

## Success Criteria

1. **Zero Terminal Requirement**: A user can create a site in Studio, launch both frontend and backend dev servers, view the site in preview, and access Payload CMS without executing any terminal commands.
2. **Safe Process Lifecycle**: Stopping servers or exiting Studio terminates all background Node processes within 2 seconds without hanging ports.
3. **Agent Readability**: An AI coding agent inspecting a SiteSpec-generated workspace finds `AGENTS.md` / `CLAUDE.md` and can accurately identify the project structure and edit instructions on the first turn.
