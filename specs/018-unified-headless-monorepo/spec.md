# Feature Specification: Unified Headless Monorepo & Spin Orchestration

**Feature Branch**: `feature/headless-payload-cms`  
**Feature Number**: `018`  
**Created**: 2026-11-13  
**Status**: Draft  
**Input**: User description: "Progress with Step 3, follow the same workflow"

---

## 1. Executive Summary

Having built the **Frontend Client & Ingestion Layer** (Step 1 - Spec 016) and the **Full Payload CMS App Scaffolder** (Step 2 - Spec 017), **Step 3** brings both sides together into a single, cohesive developer experience.

This feature introduces the **Unified Headless Monorepo Orchestrator** in SiteSpec:
1. Extending the CLI (`sitespec spin` / `sitespec generate --headless`) to emit a structured, ready-to-run monorepo workspace containing:
   - Root configuration (`package.json`, `pnpm-workspace.yaml`, `.gitignore`, `README.md`).
   - `sitespec.yaml` (canonical single source of truth).
   - `apps/web` (generated Astro frontend).
   - `apps/cms` (generated Payload 3.x backend).
2. Orchestrating concurrent development (`pnpm dev` starts both `apps/web` on port 4321 and `apps/cms` on port 3000).
3. Pre-wiring environment variables so `apps/web/.env` automatically connects to `apps/cms` out of the box.

---

## 2. User Scenarios & Testing *(mandatory)*

### User Story 1 - One-Command Headless Monorepo Generation (Priority: P1)

As a developer starting a new client project,  
I want to run `sitespec spin <project-name> --archetype <name> --cms payload`,  
So that I receive a complete, dual-app workspace with the frontend and CMS pre-wired and ready for development.

**Why this priority**: Eliminates all setup friction between frontend and backend. The user receives a production-grade headless website architecture in under 3 seconds.

**Independent Test**: Execute the headless spin orchestrator against a valid SiteSpec definition into a temporary directory. Verify that `package.json`, `pnpm-workspace.yaml`, `apps/web/package.json`, `apps/cms/package.json`, and `sitespec.yaml` exist.

**Acceptance Scenarios**:
1. **Given** a valid SiteSpec, **When** `spinHeadlessWorkspace(spec, { outDir, cms: 'payload' })` runs, **Then** both `apps/web` and `apps/cms` are generated in the destination directory.
2. **Given** the generated workspace root, **When** inspecting `pnpm-workspace.yaml`, **Then** it declares `packages: ['apps/*']`.

---

### User Story 2 - Pre-Wired Environment & Concurrent Dev Scripts (Priority: P1)

As a developer running local development on the generated project,  
I want the root `package.json` to have convenient scripts (`dev`, `build`, `start`),  
And the frontend `apps/web/.env` to be pre-configured with `PAYLOAD_PUBLIC_SERVER_URL=http://localhost:3000`,  
So that typing `pnpm dev` concurrently launches both the CMS Admin and the Astro website without any manual configuration.

**Why this priority**: A fragmented setup where developers have to open multiple terminals, create `.env` files manually, and guess port numbers creates immediate drop-off.

**Independent Test**: Verify root `package.json` contains scripts using `pnpm --filter` or concurrent execution, and verify `apps/web/.env` is written with the active CMS server URL.

**Acceptance Scenarios**:
1. **Given** the generated monorepo, **When** checking root `package.json`, **Then** scripts `dev:web`, `dev:cms`, and `dev` are defined.
2. **Given** `apps/web/.env`, **When** reading its content, **Then** `PAYLOAD_PUBLIC_SERVER_URL=http://localhost:3000` is active.

---

### User Story 3 - Standalone Generation without CMS (Backwards Compatibility) (Priority: P2)

As a user who only wants a static marketing site without a headless CMS backend,  
I want standard `sitespec generate` or `sitespec spin --cms none` to continue emitting a single standalone Astro project directly in the target directory,  
So that existing static workflows remain lightweight and completely unaffected.

**Why this priority**: Preserves Constitution Principle IV (Framework-Agnostic) and prevents forcing unnecessary monorepo complexity on pure static site projects.

**Independent Test**: Generate with `cms: 'none'`; verify it emits a flat Astro project directly into `outDir` without `apps/` nesting.

**Acceptance Scenarios**:
1. **Given** `cms: 'none'`, **When** generation runs, **Then** `outDir/src/pages/index.astro` is created directly without `apps/` subdirectories.

---

## 3. Edge Cases & Boundary Conditions

- **Port Collisions**: If a user runs both apps on a single machine, Astro runs on `4321` and Payload runs on `3000`. Root scripts clearly document these ports in `README.md`.
- **Existing Directory Conflict**: If the target directory is non-empty, the orchestrator respects the `mode: 'clean' | 'sync'` flag.
- **Specification Source of Truth**: The canonical `sitespec.yaml` is copied to the workspace root and tracked in version control, ensuring the entire monorepo can be regenerated from that single file at any time (Constitution Principle III).

---

## 4. Functional Requirements *(mandatory)*

- **FR-001**: `@sitespec/core` CLI MUST support `sitespec spin <dir> [--archetype <name>] [--cms payload|none]`.
- **FR-002**: A dedicated orchestrator module `spinHeadlessWorkspace` MUST coordinate:
  - Writing canonical `sitespec.yaml` to workspace root.
  - Calling `@sitespec/astro-generator` to generate `apps/web`.
  - Calling `@sitespec/payload-adapter` to generate `apps/cms`.
  - Writing root `package.json`, `pnpm-workspace.yaml`, `.gitignore`, and `README.md`.
- **FR-003**: Root `package.json` scripts MUST include:
  ```json
  {
    "dev": "pnpm -r --parallel dev",
    "dev:web": "pnpm --filter web dev",
    "dev:cms": "pnpm --filter cms dev",
    "build": "pnpm -r build",
    "start": "pnpm -r --parallel start"
  }
  ```
- **FR-004**: The orchestrator MUST automatically create `apps/web/.env` pre-populated from `.env.example`.
- **FR-005**: All generated files MUST pass linting and strict TypeScript checks.

---

## 5. Success Criteria *(mandatory)*

- **SC-001**: Running `spinHeadlessWorkspace(spec, { outDir, cms: 'payload' })` generates a fully structured monorepo in $< 2$ seconds.
- **SC-002**: Unit and integration tests in `tests/e2e/headless-monorepo-spin.test.ts` verify root files, `apps/web`, `apps/cms`, and cross-application environment configurations.
- **SC-003**: Existing tests across the monorepo (`pnpm test` and `pnpm run test:browser`) continue to pass with 0 regressions.

---

## 6. Assumptions & Dependencies

- Package manager for the generated monorepo defaults to `pnpm` (with standard workspace support for `npm` / `yarn`).
- Target applications are Astro (Frontend in `apps/web`) and Payload CMS 3.x (Backend in `apps/cms`).
