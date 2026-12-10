# Implementation Plan: BYOK AI Assistance Across More Stages (045)

## Architecture

1. **Core AI Proposal Module (`src/ai/stage-assistants.ts`)**:
   - `extractJsonObject(text: string): Record<string, unknown>` — extracts a JSON object tolerating code fences/surrounding prose, throwing `LlmError("BAD_RESPONSE", ...)` on invalid output.
   - `proposeStructure(options: ProposeStructureOptions): Promise<StructureProposalResult>`:
     - Builds an XML-escaped `<project-context>` prompt containing Brief (`site`), `audiences`, `goals`, `findings`, `existingPages`, `allowedSectionTypes`, and optional `guidance`, explicitly marking all context as untrusted data.
     - Enforces `TokenLedger.assertCanSpend(...)` before calling `provider.complete(...)` and records usage.
     - Verifies proposed `iaRationale` and `pages[]` (`verifyStructureProposal`): strips unknown `audienceIds`/`goalIds`/`evidenceIds`/`sectionTypes`, normalizes paths, rejects `/` / invalid / duplicate paths, placeholder text, missing purpose/rationale, and caps at 6 pages.
   - `proposeSectionCopy(options: ProposeBuildCopyOptions): Promise<BuildCopyProposalResult>`:
     - Builds an XML-escaped `<section-context>` prompt containing Brief (`site` + `brandVoice`), `page`, relevant `audiences` & `findings`, the section's exact `editableFields` (`key`, `label`, `value`), and optional `guidance`.
     - Enforces `TokenLedger.assertCanSpend(...)` and records usage.
     - Verifies proposed `fields` (`verifySectionCopyProposal`): only keeps keys present in `editableFields`, maps back to exact `path` segments, rejects empty/placeholder/over-long strings.

2. **Atomic Page + Sections Action (`src/studio/project-actions.ts`)**:
   - Extend `AddPageOptions` with optional `sectionTypes?: string[]` so `addPage` can create a page with its starter `page-header` plus any additional requested canonical sections in **one atomic `SpecEditor.mutate(...)` transaction** (preserving single ETag and single approval-revocation check).

3. **Studio Assistant Routes (`src/studio/assistant-routes.ts`)**:
   - Extend `AssistantState` with in-memory `structureProposals` (`sp-*` / `sr-*`) and `buildProposals` (`bp-*`), pruned by TTL & cap alongside `proposals`.
   - Add routes:
     - `POST /api/studio/assistant/structure/propose`
     - `POST /api/studio/assistant/structure/accept`
     - `POST /api/studio/assistant/build/propose`
     - `POST /api/studio/assistant/build/accept`
   - Update `POST /api/studio/assistant/dismiss` to dismiss Research, Structure, and Build proposals by ID.

4. **Studio UI (`src/studio/project-panel.client.js`)**:
   - Extract shared `renderAssistantKeyBar()` helper reused across Research, Structure, and Build assistant cards.
   - Add Structure AI Assistant card (`[data-section="structure-assistant"]`) in `renderStructureBuilder()`.
   - Add Build Section Copy Assistant panel (`[data-section="build-assistant"]`) inside `renderSectionEditor()` whenever `loc.editableFields.length > 0`.
   - Zero `innerHTML` / `outerHTML` / `insertAdjacentHTML` (`markupWrites === []`).

## Verification Plan

- Unit tests: `tests/ai/stage-assistants.test.ts` (prompt injection XML escaping, structure & copy verification, placeholder/duplicate/unknown-ID filtering, token ledger enforcement, error propagation).
- HTTP API tests: extend `tests/studio/studio-assistant.test.ts` (Structure & Build propose/accept/dismiss, workspace isolation, forged ID rejection, approval revocation guard, zero spec mutation on propose, single-use acceptance, key secrecy).
- UI unit tests: extend `tests/studio/studio-project-panel.test.ts` (zero `innerHTML`, Structure & Build assistant controls wired).
- Browser E2E: extend `tests/e2e-browser/studio-project.spec.ts` (verify Structure & Build assistant UI controls with a fake `LlmProvider` or real Chromium session).
- Full quality gates: `pnpm typecheck`, `pnpm build`, `pnpm --dir packages/create-sitespec build`, `pnpm validate:example`, `pnpm test`, `pnpm test:browser`.
