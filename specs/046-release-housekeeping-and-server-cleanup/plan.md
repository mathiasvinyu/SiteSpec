# Implementation Plan: Release Housekeeping (`v1.1.0-beta.1`) & `server.ts` Cleanup (046)

## Changes

1. **Studio Shell Extraction (`src/studio/`)**:
   - `src/studio/studio-shell.css` — extracted CSS styles from `getStudioHtml`, served at `GET /studio/studio-shell.css`.
   - `src/studio/studio-shell.client.js` — extracted Studio shell client script from `getStudioHtml`, reading `window.__SITESPEC_INITIAL_STATUS__` and `window.__SITESPEC_INITIAL_PROJECTS__`, served at `GET /studio/studio-shell.js`.
   - `src/studio/studio-shell.html` — clean HTML template linking `/studio/studio-shell.css`, bootstrapping the two safe JSON globals, and loading `/studio/studio-shell.js` and `/studio/project-panel.js`.
   - `src/studio/studio-shell.ts` — exports `resolveStudioAssetPath(filename)` and `renderStudioShellHtml(initialStatus, initialProjects)` with HTML entity escaping (`escapeHtml`) and `<` escaping inside JSON (`safeJsonForScript`).
   - `src/studio/server.ts` — removes inline `getStudioHtml`, serves `/studio/studio-shell.css` and `/studio/studio-shell.js`, and calls `renderStudioShellHtml(...)` on `GET /`.
2. **Build Pipeline (`package.json`)**:
   - Copy `src/studio/studio-shell.html`, `src/studio/studio-shell.css`, and `src/studio/studio-shell.client.js` into `dist/cli/` during `pnpm build` alongside `preview-bridge.js` and `project-panel.client.js`.
3. **Documentation (`ROADMAP.md`)**:
   - Add Phase 8 (`Research-First Specification & Novice-First Studio — v1.1.0-beta.1`) documenting features `038`–`046` and update the maturity overview diagram.
4. **Verification & Tests**:
   - Extend `tests/unit/studio-server.test.ts` (verify `/studio/studio-shell.css`, `/studio/studio-shell.js`, and `renderStudioShellHtml` XSS/placeholder safety).
   - Extend `tests/cli/standalone-cli.test.ts` (verify bundled CLI serves `/studio/studio-shell.css` and `/studio/studio-shell.js`).
   - Run full quality gates (`typecheck`, `build`, `create-sitespec build`, `validate:example`, `test`, `test:browser`).
