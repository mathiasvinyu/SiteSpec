# Implementation Plan: Retire Pre-Made Templates & Hardcoded Domain Processes

**Branch**: `038-retire-premade-templates` | **Date**: 2026-12-10 | **Spec**: [spec.md](file:///Volumes/Sandbox/SiteSpec/specs/038-retire-premade-templates/spec.md)

## Constitution Check (`v1.1.0`)

- **Principle XVI (Stage-Exhaustive 7-Stage Workflow)**: PASS — Every new project starts cleanly in the Brief stage of the 7-stage progression.
- **Principle XVII (Zero Pre-Made Templates & Zero Hardcoded Domain Processes)**: PASS — Deletes all 5 pre-made industry templates from `src/templates/`, deletes the 4 hardcoded accelerator/industry packages, deletes `discovery-engine.ts` and `copilot-engine.ts`, and switches `init`, `spin`, and `create-sitespec` to the single blank canonical starter.
- **Principle XVIII (Novice-First Studio Clarity & Single Validated Edit Path)**: PASS — Removes competing legacy Discovery Wizard and keyword-matched Copilot surfaces from Studio.
- **Section 9 (Branching & Safety Tag)**: PASS — Work runs on feature branch `038-retire-premade-templates` branched after annotated safety tag `pre-template-retirement-2026-12-10` on `main`.
- **Section 11 (Non-Negotiable Constraints 1–12)**: PASS — Zero violations; moves golden validation fixture strictly to `tests/fixtures/golden-veridian-peak.sitespec.yaml` (never distributed in `src/templates/` or `dist/templates/`).

## Implementation Slices

1. **Delete pre-made templates & hardcoded industry packages**:
   - Move `src/templates/professional-services.sitespec.yaml` → `tests/fixtures/golden-veridian-peak.sitespec.yaml` strictly as an automated test fixture.
   - Delete `src/templates/{saas,local-business,enterprise,contractor}.sitespec.yaml` so `src/templates/` holds only `research-first.sitespec.yaml`.
   - Delete `packages/{accelerator-engine,accelerator-framework,accelerator-validation,industry-models}` and remove them from root `package.json`.
2. **Remove legacy Studio wizard & keyword copilot**:
   - Delete `src/studio/{discovery-engine.ts,copilot-engine.ts,safe-write.ts}`.
   - Remove Discovery Wizard tab, `/api/build`, Copilot drawer, and `/api/studio/copilot/*` from `src/studio/server.ts` and `src/studio/index.ts`.
3. **Update CLI `init`, `spin`, and `create-sitespec` to blank canonical starter only**:
   - `src/cli/init-command.ts`: remove `SAMPLE_TEMPLATES` & archetype map; always scaffold from `research-first.sitespec.yaml`; throw clear migration error on any retired `--template` value.
   - `src/cli/sitespec.ts`: update `init` and `spin` help text & option handling; `spin` scaffolds from `initializeSiteSpec` (blank starter) and rejects `--archetype` with a clear migration error.
   - `packages/create-sitespec/src/{index.ts,cli.ts}`: remove archetype picker and pre-made templates; always scaffold from the blank starter and reject retired `--template` values clearly.
4. **Sync dependencies, tests, and docs**:
   - Re-sync `pnpm-lock.yaml` after removing the 4 workspace packages.
   - Repoint golden-fixture tests and `factory-validation-engine` compiler to `tests/fixtures/golden-veridian-peak.sitespec.yaml` / `fixtures/reference-project/sitespec.yaml`.
   - Remove obsolete copilot/wizard/accelerator-matrix tests; add regression tests verifying retired template/archetype flags fail fast with clear migration errors and Studio no longer serves `/api/build` or `/api/studio/copilot/*`.
   - Update `README.md` and `BETA-QUICKSTART.md`.
   - Verify `pnpm typecheck`, `pnpm build`, `pnpm --dir packages/create-sitespec build`, `pnpm validate:example`, `pnpm test`, and `pnpm test:browser`.
