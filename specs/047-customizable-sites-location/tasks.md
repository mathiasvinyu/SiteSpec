# Tasks: Customizable Sites Location (047)

- [x] T001 Create `src/studio/user-config.ts` (`StudioConfigStore`, `defaultSitesDir`, `expandHomePath`, `formatDisplayPath`).
- [x] T002 Wire `--sites-dir` in `src/cli/sitespec.ts` and integrate `StudioConfigStore`, `/api/studio/settings`, custom `baseDir`/`saveAsDefault` creation, and Sites Root discovery in `src/studio/server.ts`.
- [x] T003 Add Location input, live path preview, "Save as default" toggle to `#new-project-modal` and add `#sites-settings-modal` in `src/studio/studio-shell.html`, `src/studio/studio-shell.client.js`, and `src/studio/project-panel.client.js` (race-safe async loading).
- [x] T004 Add unit tests in `tests/studio/user-config.test.ts`.
- [x] T005 Extend HTTP API tests in `tests/unit/project-switcher.test.ts` and Chromium E2E tests in `tests/e2e-browser/studio-project.spec.ts`.
- [x] T006 Run full quality gates (`pnpm typecheck`, `pnpm build`, `pnpm --dir packages/create-sitespec build`, `pnpm validate:example`, `pnpm test`, `pnpm test:browser`).
