# Feature Specification: BYOK AI Assistance Across More Stages

**Feature Branch**: `045-byok-stage-ai-assistants`
**Created**: 2026-12-10
**Status**: Active

## Summary

Extend SiteSpec Studio's provider-agnostic BYOK AI layer (`LlmProvider` + `TokenLedger`) beyond Stage 2 (Research) to offer optional, schema-constrained, human-reviewed proposals in:

1. **Stage 3 — Structure**: Propose sitemap pages (`title`, `path`, `purpose`, `rationale`, `inPrimaryNav`, `audienceIds`, `goalIds`, `evidenceIds`, canonical `sectionTypes`) and an optional `iaRationale` grounded in the project's Brief and Research findings.
2. **Stage 5 — Build**: Propose real, non-placeholder section copy for the currently selected section's `editableFields`, grounded in the project's Brief, brand voice, page purpose, and Research findings.

## Constitutional Alignment

- **Section 5 (AI Usage Principles)**:
  - AI is strictly confined to upstream authoring/structuring within the 7-stage workflow.
  - All proposals are schema-constrained, verified before display (rejecting placeholder text, unknown IDs, duplicate/invalid paths, unknown section types, or unknown field paths), and **never** written to `sitespec.yaml` until a human explicitly accepts them.
  - Provider-agnostic via `LlmProvider` with BYOK held in memory only (`AssistantState`), never written to disk or echoed in responses, and governed by `TokenLedger`.
  - Deterministic mock-provider testing without live external API calls.
- **Principle XVII**: Zero pre-made templates or hardcoded domain copy.
- **Principle XVIII & Section 4.5**: Every accepted write flows through `SpecEditor` (preserving comments, validating schema, enforcing ETag `ifMatch` and `confirmRevokeApproval`); zero `innerHTML`/`outerHTML`/`insertAdjacentHTML` in `project-panel.client.js`.

## User Scenarios & Acceptance Criteria

1. **Structure Sitemap & Section Proposals**:
   - With a session BYOK key configured, a user in Stage 3 (Structure) clicks **Propose sitemap & sections** (optionally providing brief guidance).
   - Running the assistant does not modify `sitespec.yaml`.
   - Invalid proposals (placeholder copy, `/` or duplicate paths, invalid paths, unknown section types) are filtered out and reported as discarded; unknown `audienceIds`/`goalIds`/`evidenceIds` are stripped.
   - Each proposed page and optional IA rationale is shown for review with **Accept** and **Dismiss** actions.
   - Accepting a proposed page atomically adds the page, its header nav link (if requested), and its canonical sections via `SpecEditor`, respecting `ifMatch` and `confirmRevokeApproval`. Accepting the same proposal twice fails cleanly with `NO_PROPOSAL`.
2. **Build Section Copy Proposals**:
   - With a session BYOK key configured and a section open in the Section Editor (Stage 5 Build or Stage 3 Structure), the user clicks **Draft section copy with AI** (optionally providing brief guidance).
   - Running the assistant does not modify `sitespec.yaml`.
   - Only fields matching the section's real `editableFields` with non-empty, non-placeholder values are presented; each field displays its current value alongside an editable proposed value and include/exclude toggle.
   - Clicking **Apply proposed copy** atomically applies all selected fields via `SpecEditor` (respecting `ifMatch` and `confirmRevokeApproval`) and refreshes the live section editor and project model.
3. **Shared BYOK Key UX & Security**:
   - Users can set their session BYOK key directly from Research, Structure, or Build without switching stages; the key is never written to disk or returned by any API endpoint.
   - Token usage from Research, Structure, and Build proposals is tracked in the shared session `TokenLedger` and enforced before calling the model.
