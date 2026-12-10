# Tasks: BYOK AI Assistance Across More Stages (045)

- [x] T001 Create `src/ai/stage-assistants.ts` implementing `extractJsonObject`, `proposeStructure`, `verifyStructureProposal`, `proposeSectionCopy`, and `verifySectionCopyProposal`.
- [x] T002 Extend `addPage` in `src/studio/project-actions.ts` with optional atomic `sectionTypes?: string[]` support.
- [x] T003 Extend `AssistantState` and `handleAssistantRoute` in `src/studio/assistant-routes.ts` with Structure (`/structure/propose`, `/structure/accept`) and Build (`/build/propose`, `/build/accept`) endpoints plus unified `/dismiss`.
- [x] T004 Add shared BYOK key bar, Structure Assistant card, and Build Copy Assistant panel to `src/studio/project-panel.client.js` (zero `innerHTML`).
- [x] T005 Add unit tests in `tests/ai/stage-assistants.test.ts` for Structure and Build AI proposal services.
- [x] T006 Extend `tests/studio/studio-assistant.test.ts` with HTTP tests covering Structure & Build propose/accept/dismiss, security boundaries, and approval-revocation guards.
- [x] T007 Extend `tests/studio/studio-project-panel.test.ts` and `tests/e2e-browser/studio-project.spec.ts` with UI & Chromium E2E tests for Structure and Build BYOK assistants.
- [x] T008 Run full quality gates (`pnpm typecheck`, `pnpm build`, `pnpm --dir packages/create-sitespec build`, `pnpm validate:example`, `pnpm test`, `pnpm test:browser`).
