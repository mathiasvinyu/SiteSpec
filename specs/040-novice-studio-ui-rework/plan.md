# Implementation Plan: Novice-First Studio UI Rework & Top-Level Project Creation

**Branch**: `040-novice-studio-ui-rework` | **Date**: 2026-12-10 | **Spec**: [spec.md](./spec.md)

## Summary

Upgrade SiteSpec Studio's top-level shell and 7-stage Project screen so a first-time user can create a new project from a prominent top-level **`+ New Project`** header button, switch cleanly between projects with instant 7-stage refresh, navigate a calm, numbered 7-stage workflow with plain-English guidance and visual design colour pickers, and keep technical developer controls neatly organized behind a collapsible **Dev Tools** menu.

## Constitution Check (`v1.1.0`)

| Principle / Constraint | Compliance |
|---|---|
| **Principle XVI (Exhaustive 7-Stage Authoring)** | Keeps all 7 stages and their full authoring capabilities front and center, adding numbered steps, overall progress bar, plain-English guidance, and stage-to-stage navigation. |
| **Principle XVII (Zero Pre-Made Templates & Hardcoded Processes)** | Top-level `+ New Project` creates exclusively the blank `research-first` starter via `initializeSiteSpec` — zero template selectors or hardcoded industry workflows. |
| **Principle XVIII (Novice-First Clarity & SpecEditor Single-Write Gate)** | Surfaces `+ New Project` prominently in the top header, declutters dev chrome into a collapsible **Dev Tools** menu, hides raw JSON-path jargon from novices by default, and preserves `SpecEditor` as the sole spec mutation path. |
| **DOM Security Invariant** | `src/studio/project-panel.client.js` continues using strictly `el(...)` and `textContent` with zero `innerHTML`/`outerHTML`/`insertAdjacentHTML` writes (`markupWrites === []`). |

## Architecture & Changes

### 1. Multi-Project Creation & Discovery (`src/studio/server.ts`)
- Add `POST /api/studio/projects/create`:
  - Accepts `{ name, folder? }`.
  - Validates `name` (1–120 chars).
  - Computes safe kebab-case folder slug (`slugifyFolderName`), preventing any path traversal (`path.relative(baseDir, targetDir)` check).
  - Determines `baseDir`: sibling directory of `orchestrator.getWorkspaceDir()` when current workspace already has a `sitespec.yaml`, or `orchestrator.getWorkspaceDir()` when empty.
  - Refuses `409 SPEC_EXISTS` if `targetDir/sitespec.yaml` already exists.
  - Initializes the project via `initializeSiteSpec({ name, outDir: targetDir })`, switches `orchestrator.setWorkspaceDir(targetDir)`, and returns `201` with `{ success: true, currentWorkspace, projectName, status, projects, project }`.
- Enhance `discoverProjects()` to deduplicate discovered paths and scan both `process.cwd()` and the parent directory of `orchestrator.getWorkspaceDir()`, so newly created sibling projects always appear in the switcher regardless of working directory.

### 2. Uncluttered Studio Header, Top-Level `+ New Project` Modal & Clean Project Switch (`src/studio/server.ts`)
- **Top Header**:
  - Left side: Brand mark (`SiteSpec Studio`), active **Project Switcher** button, and a prominent primary **`+ New Project`** button (`id="btn-new-project"`, `data-action="open-new-project"`) directly visible at top level.
  - Right side: Clean **Start / Stop Servers** button + a single **Dev Tools ▾** dropdown (`id="btn-dev-tools"`) neatly housing the `Web: :4321` & `CMS: :3000` status pills, `Open CMS Admin`, and `Logs` toggle so novices aren't hit with infrastructure clutter on launch while every tool stays 1 click away.
- **New Project Modal (`id="new-project-modal"`)**:
  - Clean modal with Project Name input (`id="new-project-name"`), live auto-suggested Folder Name input (`id="new-project-folder"`), inline error feedback (`id="new-project-error"`), Cancel, and **Create Project** (`id="btn-confirm-new-project"`).
  - On success: updates `#ws-name`, `availableProjects`, `currentStatus`, switches to the `project` tab, and calls `window.SiteSpecProject.resetAndRefresh()`.
- **Project Switcher Fix**:
  - `switchProject()` calls `window.SiteSpecProject.resetAndRefresh()` so switching projects always clears stale editors/drafts and loads the newly selected project's real 7-stage state.

### 3. Guided Novice-First 7-Stage Workspace (`src/studio/project-panel.client.js`)
- Expose `resetAndRefresh()` on `window.SiteSpecProject` to clear open section editors, preview frame state, drafts, and `userPicked` on workspace switch.
- **Numbered Stage Rail & Overall Progress**:
  - Display `1. Brief` … `7. Publish` with a visual overall progress bar (`X of 7 stages complete`) at the top of the rail.
- **Plain-English Stage Guidance & Cleaner Next Step**:
  - Add concise stage intro guidance (`STAGE_GUIDE`) explaining what the user is shaping on each stage.
  - Humanize the Next Step card: show a plain-English field label (`humanizeJsonPath(n.path)`) while keeping `<code class="pj-path">` cleanly styled and subtle (preserving Playwright `.pj-next .pj-path` selector compatibility!).
- **Visual Design Colour Pickers**:
  - On the **Design** stage, pair each semantic colour token (`actionPrimary`, `actionSecondary`, `backgroundPrimary`, `textPrimary`) with a live synchronized `<input type="color">` swatch beside the hex text input.
- **Stage Footer Navigation**:
  - Add clean **← Previous stage** (`data-action="prev-stage"`) and **Continue to [Next Stage] →** (`data-action="next-stage"`) footer controls at the bottom of every stage.
- **Refined Visual Polish**:
  - Elevated spacing, crisp typography scale, subtle card headers, responsive flex/grid reflow for `1024px`–`1280px` laptop viewports, and accessible focus outlines.

## Verification Strategy

1. **API tests (`tests/studio/studio-project.test.ts`)**: Test `POST /api/studio/projects/create` (happy path, folder sanitization, duplicate folder `409`, path traversal rejection, and switching active workspace).
2. **Stand-in DOM Panel tests (`tests/studio/studio-project-panel.test.ts`)**: Verify overall progress bar, numbered stages, `prev-stage` / `next-stage` navigation, synchronized colour pickers on Design, `resetAndRefresh()` clearing stale drafts, and `markupWrites === []`.
3. **Playwright Browser E2E (`tests/e2e-browser/studio-project.spec.ts`)**: Verify top-level **`+ New Project`** button visibility without opening the switcher, creating a second project via the modal, switching back and forth between the two projects with live 7-stage Project refresh, using **Continue to Research →**, and toggling the **Dev Tools** menu.
4. **Full quality gates**: `pnpm typecheck`, `pnpm build`, `pnpm --dir packages/create-sitespec build`, `pnpm validate:example`, `pnpm test`, `pnpm test:browser`.
