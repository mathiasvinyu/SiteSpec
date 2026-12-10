# Tasks: Release Housekeeping (`v1.1.0-beta.1`) & `server.ts` Cleanup (046)

- [x] T001 Extract `src/studio/studio-shell.css`, `src/studio/studio-shell.client.js`, and `src/studio/studio-shell.html` from `src/studio/server.ts`.
- [x] T002 Create `src/studio/studio-shell.ts` with safe HTML/JSON rendering and asset path resolution; refactor `src/studio/server.ts` to use it and serve `/studio/studio-shell.css` and `/studio/studio-shell.js`.
- [x] T003 Update `package.json` `build` script to copy Studio shell assets into `dist/cli/`.
- [x] T004 Update `ROADMAP.md` to reflect Constitution `v1.1.0` and shipped features `038`–`046` (`v1.1.0-beta.1`).
- [x] T005 Extend `tests/unit/studio-server.test.ts`, `tests/unit/project-switcher.test.ts`, and `tests/cli/standalone-cli.test.ts` to cover modular Studio shell assets and safe rendering.
- [x] T006 Run all quality gates (`pnpm typecheck`, `pnpm build`, `pnpm --dir packages/create-sitespec build`, `pnpm validate:example`, `pnpm test`, `pnpm test:browser`).
