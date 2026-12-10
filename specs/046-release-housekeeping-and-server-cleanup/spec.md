# Feature Specification: Release Housekeeping (`v1.1.0-beta.1`) & `server.ts` Cleanup

**Feature Branch**: `046-release-housekeeping-and-server-cleanup`
**Created**: 2026-12-10
**Status**: Active

## Summary

Prepare the repository for the **`v1.1.0-beta.1`** release by:
1. Refactoring the monolithic ~2,915-line `src/studio/server.ts` to extract its ~2,200 lines of inline HTML, CSS, and client-side JavaScript into dedicated, maintainable static assets (`studio-shell.html`, `studio-shell.css`, `studio-shell.client.js`) rendered by a small, XSS-safe template loader (`src/studio/studio-shell.ts`), while preserving every HTTP endpoint, DOM ID, security header, and standalone bundled CLI behavior.
2. Updating `ROADMAP.md` to document the shipped Constitution `v1.1.0` architecture and `038`–`046` milestones cleanly.
3. Verifying all quality gates (`pnpm typecheck`, `pnpm build`, `pnpm --dir packages/create-sitespec build`, `pnpm validate:example`, `pnpm test`, `pnpm test:browser`) in preparation for merging to `main` and tagging `v1.1.0-beta.1`.

## Acceptance Criteria

1. `src/studio/server.ts` contains only HTTP server wiring, loopback/origin guards, and API route handlers (~730 lines, zero embedded multi-hundred-line HTML/CSS/JS blocks).
2. `GET /` renders `studio-shell.html` with safe HTML/JSON escaping and zero unreplaced template placeholders (`{{...}}`); `GET /studio/studio-shell.css` and `GET /studio/studio-shell.js` return 200 OK with `Cache-Control: no-store` in both `tsx` dev mode and the bundled standalone `dist/cli/sitespec.js` binary.
3. All existing Studio API tests, standalone CLI tests, and all 8 Playwright Chromium E2E tests pass unchanged with zero regressions.
4. `ROADMAP.md` accurately reflects the shipped research-first 7-stage Studio workflow, zero-template Constitution `v1.1.0` model, Content Model & Assets authoring, visual polish, E2E dogfooding, and BYOK AI assistance across Research, Structure, and Build.
