# Phase 0 Research: 027 Studio Project Hub & AI Workspace Orchestrator

## 1. Zero-Terminal Server Lifecycle Management

### Objective
Provide safe, robust process execution in Node.js for parallel web (`apps/web` running Astro dev) and CMS (`apps/cms` running Next.js / Payload dev) without relying on shell scripting or user terminal commands.

### Technical Findings & Decisions
- **Execution Mechanism**: Use Node's `child_process.spawn()` with detached process group management (`detached: true` on POSIX systems).
- **Graceful Termination**:
  - In POSIX, child processes (like Next.js or Astro) often spawn sub-processes. Simply calling `child.kill()` only terminates the parent shell, leaving orphaned processes holding ports `4321` and `3000`.
  - **Solution**: Kill the process group using `process.kill(-child.pid, 'SIGTERM')` followed by a fallback `SIGKILL` after 2000ms if the process has not exited.
  - Intercept Studio parent process exit signals (`process.on('SIGINT')`, `process.on('SIGTERM')`, `process.on('exit')`) to terminate all active child processes before Studio closes.
- **Port Conflict Handling**:
  - Before spawning, test port availability using `net.createServer().listen(port)`.
  - If a port is occupied, return a descriptive error in `/api/orchestrator/start` with the conflicting PID and suggested resolution.
- **Log Streaming & Telemetry**:
  - Buffer recent stdout/stderr output (last 100 lines) per process in memory so `/api/orchestrator/status` can display real-time terminal output in the Studio UI without third-party dependencies.

---

## 2. Agent Blueprint Architecture (`CLAUDE.md` & `AGENTS.md`)

### Objective
Ensure any AI coding assistant (Claude Code, Antigravity, Cursor, Copilot) instantly understands the SiteSpec monorepo structure and follows constitutional specification-first workflow.

### Technical Findings & Decisions
- **File Standardization**: Both `CLAUDE.md` and `AGENTS.md` should be emitted at the root of every spun workspace (`my-headless-corp`, `my-demo-site`, etc.).
- **Content Requirements**:
  1. **Core Directive**: *"Do not hand-edit generated code in `apps/` without updating `sitespec.yaml`. `sitespec.yaml` is the single source of truth."*
  2. **Monorepo Topology**:
     - `sitespec.yaml`: Canonical definition of routes, themes, content collections, and page blueprints.
     - `apps/web`: Astro frontend (consumes Payload CMS REST/GraphQL APIs and renders dynamic block variants).
     - `apps/cms`: Payload CMS v3 (runs on Next.js 15, SQLite/Postgres with Lexical rich text).
  3. **Prescribed AI Commands**:
     - How to validate the spec: `sitespec validate sitespec.yaml`
     - How to recompile after spec updates: `sitespec generate sitespec.yaml --cms payload`
     - How to test changes: `pnpm dev:web` and `pnpm dev:cms`

---

## 3. In-Studio AI Refinement Integration

### Objective
Allow users in Studio to enter natural language instructions (e.g. *"Add a Testimonials block with 3 reviews and a Contact form"*) and preview/apply the change cleanly to `sitespec.yaml`.

### Technical Findings & Decisions
- **Integration Points**:
  - Existing packages: `@sitespec/change-planner` (contains `AmbiguityDetector`, `IntentAnalyzer`, and `ProposalBuilder`).
  - Studio API: Add endpoint `POST /api/refine` in `src/studio/server.ts`.
- **Workflow**:
  1. User submits prompt string + target project path.
  2. Studio passes prompt and current `sitespec.yaml` to `ProposalBuilder`.
  3. Studio returns the proposal (diff, summary, impacted pages/blocks).
  4. User clicks "Apply Proposal" -> `POST /api/refine/apply` updates `sitespec.yaml` on disk and invokes `generateAstroSite` / Payload adapter to refresh the apps.
