# Implementation Plan: Customizable Sites Location (047)

## Architecture

1. **User Config Module (`src/studio/user-config.ts`)**:
   - `defaultSitesDir()`: returns `path.join(os.homedir(), "SiteSpec Sites")`.
   - `expandHomePath(input: string)`: expands leading `~` or `~/...` against `os.homedir()`, validates non-empty absolute path (rejects relative paths and filesystem root).
   - `formatDisplayPath(absPath: string)`: formats `os.homedir()` prefix as `~` for clean UI readability.
   - `StudioConfigStore`:
     - Reads/writes JSON at `configPath` (`options.configFile ?? process.env.SITESPEC_CONFIG_FILE ?? path.join(os.homedir(), ".sitespec", "config.json")`).
     - Schema: `{ sitesDir?: string; recentProjects?: string[] }`.
     - Methods: `read()`, `getSitesDir(fallback)`, `setSitesDir(rawPath)`, `resetSitesDir()`, `addRecentProject(dir)`, `removeRecentProject(dir)`, `getRecentProjects()`.

2. **CLI & Server Integration (`src/cli/sitespec.ts`, `src/studio/server.ts`)**:
   - Add `--sites-dir <path>` option to `sitespec studio` in `src/cli/sitespec.ts`.
   - Add `sitesDir?: string` and `configFile?: string` to `StudioServerOptions`.
   - Resolve `activeSitesDir` cleanly:
     - Priority: `options.sitesDir` → `process.env.SITESPEC_SITES_DIR` → saved `configStore.read().sitesDir` (when launched without an isolated `--dir`) → default `~/SiteSpec Sites`.
     - Resolve `defaultNewProjectBaseDir()`:
       - If `options.sitesDir` or `process.env.SITESPEC_SITES_DIR` is set, or user updated `sitesDir` during this session → `activeSitesDir`.
       - Else if an explicit `options.workspaceDir` was passed: sibling parent if `sitespec.yaml` exists inside it, otherwise `workspaceDir`.
       - Else → `activeSitesDir` (`config.sitesDir ?? ~/SiteSpec Sites`).
   - Update `discoverProjects()` to scan `activeSitesDir`, `configStore.getRecentProjects()`, and the current workspace/sibling dirs (filtering out the SiteSpec core repo root itself unless explicitly targeted).
   - Add endpoints:
     - `GET /api/studio/settings` → `{ success: true, sitesDir, defaultSitesDir, newProjectBaseDir, displaySitesDir, configPath, recentProjects }`
     - `POST /api/studio/settings` → accepts `{ sitesDir: string }` (or `{ reset: true }`), validates & persists via `StudioConfigStore`, rescans `discoverProjects()`, and returns updated settings + projects.
   - Extend `POST /api/studio/projects/create`:
     - Accepts optional `baseDir` (expands `~`, validates absolute non-root path) and optional `saveAsDefault: boolean` (persists `baseDir` via `configStore.setSitesDir(baseDir)`).
     - Registers created `targetDir` via `configStore.addRecentProject(targetDir)`.
   - Update archive/delete endpoints to call `configStore.removeRecentProject(check.targetDir)`.

3. **Studio UI (`src/studio/studio-shell.html`, `src/studio/studio-shell.client.js`, `src/studio/studio-shell.source.css`)**:
   - Upgrade **+ New Project** modal (`#new-project-modal`):
     - Add **Location (parent folder)** input (`#new-project-location`) pre-filled from `/api/studio/settings` (`newProjectBaseDir`).
     - Add live full-path preview (`#new-project-path-preview`) showing `<location>/<folderSlug>`.
     - Add checkbox `#new-project-save-default` ("Save as my default Sites folder").
   - Add **Sites Folder Settings** modal (`#sites-settings-modal`), reachable from both **Project Switcher** header (`#btn-sites-settings`) and **⚙ Dev Tools** menu (`#btn-dev-sites-settings`):
     - Shows current Sites Root input (`#settings-sites-dir`), live note explaining `~/SiteSpec Sites` default, **Reset to default** button, and **Save location** button.
   - Recompile `studio-shell.css` via `pnpm css:build`.

4. **Verification**:
   - Unit tests: `tests/studio/user-config.test.ts` (tilde expansion, path validation, persistence, recentProjects add/remove, reset).
   - HTTP API tests: extend `tests/unit/project-switcher.test.ts` (settings GET/POST, creating a project at custom `baseDir`, `saveAsDefault`, discovery across Sites Root + recentProjects).
   - Real Chromium Playwright E2E: extend `tests/e2e-browser/studio-project.spec.ts` (open Sites Folder Settings, customize Sites Root, create project with live full-path preview at custom location, verify persistence and discovery).
   - Full quality gates: `pnpm typecheck`, `pnpm build`, `pnpm --dir packages/create-sitespec build`, `pnpm validate:example`, `pnpm test`, `pnpm test:browser`.
