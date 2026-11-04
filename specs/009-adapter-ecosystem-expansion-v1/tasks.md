# Tasks: Adapter Ecosystem Expansion v1

**Input**: Design documents from `/specs/009-adapter-ecosystem-expansion-v1/`
**Prerequisites**: [plan.md](file:///Volumes/Sandbox/SiteSpec/specs/009-adapter-ecosystem-expansion-v1/plan.md), [spec.md](file:///Volumes/Sandbox/SiteSpec/specs/009-adapter-ecosystem-expansion-v1/spec.md), [research.md](file:///Volumes/Sandbox/SiteSpec/specs/009-adapter-ecosystem-expansion-v1/research.md), [data-model.md](file:///Volumes/Sandbox/SiteSpec/specs/009-adapter-ecosystem-expansion-v1/data-model.md), [contracts/](file:///Volumes/Sandbox/SiteSpec/specs/009-adapter-ecosystem-expansion-v1/contracts/)

## Format: `[ID] [P?] [Story/Phase] Description`
- **[P]**: Can run in parallel (different files, no conflicting dependencies)
- **[Story/Phase]**: US1 (Next.js/Frontend), US2 (Framework & Registry), US3 (Deployment Adapters), US4 (CMS Adapters), US5 (Golden Verification), SETUP, FOUNDATION, POLISH

---

## Phase 1: Setup (Package Scaffolding)

**Purpose**: Initialize monorepo packages for the adapter platform.

- [x] `T001` `[P]` `[SETUP]` Initialize package structure and `package.json` for `packages/adapter-framework`
- [x] `T002` `[P]` `[SETUP]` Initialize package structure and `package.json` for `packages/adapter-registry`
- [x] `T003` `[P]` `[SETUP]` Initialize package structure and `package.json` for `packages/adapter-validation`
- [x] `T004` `[P]` `[SETUP]` Initialize package structure and `package.json` for `packages/nextjs-adapter`
- [x] `T005` `[P]` `[SETUP]` Initialize package structure and `package.json` for `packages/vercel-adapter`
- [x] `T006` `[P]` `[SETUP]` Initialize package structure and `package.json` for `packages/netlify-adapter`
- [x] `T007` `[P]` `[SETUP]` Initialize package structure and `package.json` for `packages/sanity-adapter`
- [x] `T008` `[P]` `[SETUP]` Initialize package structure and `package.json` for `packages/payload-adapter`
- [x] `T009` `[SETUP]` Update monorepo configuration (e.g. `tsconfig.json`, `vitest.config.ts`, pnpm/npm workspace) to recognize new adapter packages

---

## Phase 2: Foundational Framework & Registry (US2 - Priority: P1)

**Purpose**: Implement common contracts, lifecycle hooks, discovery registry, and compatibility inspection.

### Tests for Foundation
- [x] `T010` `[P]` `[US2]` Unit tests for base adapter contracts and diagnostics in `packages/adapter-framework/tests/contracts.test.ts`
- [x] `T011` `[P]` `[US2]` Unit tests for `AdapterRegistry` registration, retrieval, and filtering in `packages/adapter-registry/tests/registry.test.ts`
- [x] `T012` `[P]` `[US2]` Unit tests for contract enforcement and compatibility checking in `packages/adapter-validation/tests/compatibility.test.ts`

### Implementation
- [x] `T013` `[US2]` Implement core interfaces (`BaseAdapter`, `FrontendAdapter`, `CMSAdapter`, `DeploymentAdapter`, `CapabilityModel`, `DiagnosticItem`) in `packages/adapter-framework/src/types.ts`
- [x] `T014` `[US2]` Implement base validation helpers and context definitions in `packages/adapter-framework/src/validation.ts` and export API in `packages/adapter-framework/src/index.ts`
- [x] `T015` `[US2]` Implement `AdapterRegistry` with category lookup, capability queries, and lifecycle dispatch in `packages/adapter-registry/src/registry.ts` and `packages/adapter-registry/src/index.ts`
- [x] `T016` `[US2]` Implement `ContractValidator` runtime verification in `packages/adapter-validation/src/contract-validator.ts`
- [x] `T017` `[US2]` Implement `CompatibilityEngine` to cross-examine SiteSpec requirements against adapter capabilities in `packages/adapter-validation/src/compatibility-engine.ts` and export API in `packages/adapter-validation/src/index.ts`

---

## Phase 3: Existing Adapter Migration Gate (M3 - Hard Gate)

**Purpose**: Migrate Astro, WordPress, and Cloudflare targets to implement the new framework contracts before building new adapters.

### Tests for Migration
- [x] `T018` `[P]` `[US2]` Contract conformance tests for migrated Astro adapter in `packages/astro-generator/tests/adapter-contract.test.ts`
- [x] `T019` `[P]` `[US2]` Contract conformance tests for migrated WordPress adapter in `packages/wordpress-adapter/tests/adapter-contract.test.ts`
- [x] `T020` `[P]` `[US2]` Contract conformance tests for migrated Cloudflare deployment adapter in `packages/cloudflare-adapter/tests/adapter-contract.test.ts`

### Implementation
- [x] `T021` `[US2]` Wrap `packages/astro-generator` to implement `FrontendAdapter` and declare capabilities in `packages/astro-generator/src/adapter.ts`
- [x] `T022` `[US2]` Wrap `packages/wordpress-adapter` (unifying ACF and WPGraphQL capabilities) to implement `CMSAdapter` in `packages/wordpress-adapter/src/adapter.ts`
- [x] `T023` `[US2]` Wrap `packages/cloudflare-adapter` to implement `DeploymentAdapter` in `packages/cloudflare-adapter/src/adapter.ts`
- [x] `T024` `[US2]` Register Astro, WordPress, and Cloudflare in default adapter registry fixtures and verify baseline end-to-end generation tests pass without regressions

---

## Phase 4: Next.js Frontend Adapter (US1 - Priority: P1)

**Purpose**: Prove frontend framework independence by compiling canonical SiteSpec into a production-ready Next.js application.

### Tests for Next.js
- [x] `T025` `[P]` `[US1]` Contract test for `NextJsFrontendAdapter` implementing `FrontendAdapter` in `packages/nextjs-adapter/tests/contract.test.ts`
- [x] `T026` `[P]` `[US1]` Route & layout generation unit test in `packages/nextjs-adapter/tests/routes.test.ts`
- [x] `T027` `[P]` `[US1]` Design token compilation test in `packages/nextjs-adapter/tests/tokens.test.ts`
- [x] `T028` `[US1]` End-to-end Next.js build verification test (`npm run build` syntax and asset check) in `packages/nextjs-adapter/tests/e2e-build.test.ts`

### Implementation
- [x] `T029` `[US1]` Implement `NextJsFrontendAdapter` class declaring `FrontendCapabilities` in `packages/nextjs-adapter/src/adapter.ts`
- [x] `T030` `[US1]` Implement SiteSpec page and template tree compiler for Next.js App Router (`app/[...slug]/page.tsx`, `layout.tsx`) in `packages/nextjs-adapter/src/generators/routes.ts`
- [x] `T031` `[US1]` Implement design token generator mapping SiteSpec tokens to CSS variables and Tailwind/Next.js styles in `packages/nextjs-adapter/src/generators/tokens.ts`
- [x] `T032` `[US1]` Implement React component generator for SiteSpec sections and UI components in `packages/nextjs-adapter/src/generators/components.ts`
- [x] `T033` `[US1]` Implement package manifest (`package.json`, `next.config.js`, `tsconfig.json`) generator in `packages/nextjs-adapter/src/generators/project.ts` and export in `packages/nextjs-adapter/src/index.ts`

---

## Phase 5: Production Deployment Adapters: Vercel & Netlify (US3 - Priority: P2)

**Purpose**: Implement interchangeable deployment adapters for Vercel and Netlify adhering to common deployment contracts.

### Tests for Deployment Adapters
- [x] `T034` `[P]` `[US3]` Contract test for `VercelDeploymentAdapter` implementing `DeploymentAdapter` in `packages/vercel-adapter/tests/contract.test.ts`
- [x] `T035` `[P]` `[US3]` Packaging and config generation tests for Vercel in `packages/vercel-adapter/tests/packaging.test.ts`
- [x] `T036` `[P]` `[US3]` Contract test for `NetlifyDeploymentAdapter` implementing `DeploymentAdapter` in `packages/netlify-adapter/tests/contract.test.ts`
- [x] `T037` `[P]` `[US3]` Packaging and config generation tests for Netlify in `packages/netlify-adapter/tests/packaging.test.ts`

### Implementation
- [x] `T038` `[US3]` Implement `VercelDeploymentAdapter` declaring deployment capabilities in `packages/vercel-adapter/src/adapter.ts`
- [x] `T039` `[US3]` Implement Vercel project configuration (`vercel.json`), package bundler, and deployment hook runner in `packages/vercel-adapter/src/packager.ts` and `packages/vercel-adapter/src/index.ts`
- [x] `T040` `[US3]` Implement `NetlifyDeploymentAdapter` declaring deployment capabilities in `packages/netlify-adapter/src/adapter.ts`
- [x] `T041` `[US3]` Implement Netlify project configuration (`netlify.toml`), package bundler, and deployment hook runner in `packages/netlify-adapter/src/packager.ts` and `packages/netlify-adapter/src/index.ts`

---

## Phase 6: Headless CMS Adapters: Sanity & Payload CMS (US4 - Priority: P2)

**Purpose**: Prove content model portability across document-based (Sanity) and collection-based (Payload) headless CMS platforms.

### Tests for CMS Adapters
- [x] `T042` `[P]` `[US4]` Contract test for `SanityCMSAdapter` implementing `CMSAdapter` in `packages/sanity-adapter/tests/contract.test.ts`
- [x] `T043` `[P]` `[US4]` Schema compilation tests for Sanity document types and references in `packages/sanity-adapter/tests/schema.test.ts`
- [x] `T044` `[P]` `[US4]` Contract test for `PayloadCMSAdapter` implementing `CMSAdapter` in `packages/payload-adapter/tests/contract.test.ts`
- [x] `T045` `[P]` `[US4]` Collection and global compilation tests for Payload in `packages/payload-adapter/tests/collections.test.ts`

### Implementation
- [x] `T046` `[US4]` Implement `SanityCMSAdapter` declaring CMS capabilities in `packages/sanity-adapter/src/adapter.ts`
- [x] `T047` `[US4]` Implement Sanity schema compiler for document types, fields, relationships, and studio configuration (`sanity.config.ts`) in `packages/sanity-adapter/src/generators/schemas.ts` and `packages/sanity-adapter/src/index.ts`
- [x] `T048` `[US4]` Implement `PayloadCMSAdapter` declaring CMS capabilities in `packages/payload-adapter/src/adapter.ts`
- [x] `T049` `[US4]` Implement Payload collection compiler for collections, globals, fields, and config (`payload.config.ts`) in `packages/payload-adapter/src/generators/collections.ts` and `packages/payload-adapter/src/index.ts`

---

## Phase 7: CLI Integration & Golden SiteSpec Matrix Testing (US5 - Priority: P3)

**Purpose**: Expose adapter commands through the SiteSpec CLI and validate multi-target matrix generation against a canonical golden specification.

### Tests for CLI & Golden Matrix
- [x] `T050` `[P]` `[US5]` Unit tests for CLI adapter commands (`adapters list`, `adapters inspect`) in `packages/cli-commands/tests/adapters-command.test.ts`
- [x] `T051` `[P]` `[US5]` Integration tests for `sitespec generate --target/--cms` and `sitespec deploy --provider` flags in `packages/cli-commands/tests/generate-deploy-flags.test.ts`
- [x] `T052` `[US5]` Golden SiteSpec cross-adapter matrix test suite executing identical SiteSpec across (Astro | Next.js) × (WordPress | Sanity | Payload) × (Cloudflare | Vercel | Netlify) in `tests/matrix/golden-adapter-matrix.test.ts`

### Implementation
- [x] `T053` `[US5]` Implement `sitespec adapters list` and `sitespec adapters inspect <id>` commands in `packages/cli-commands/src/adapters.ts`
- [x] `T054` `[US5]` Update `sitespec generate` command to support `--target <astro|nextjs>` and `--cms <wordpress|sanity|payload>` with pre-flight compatibility reporting in `packages/cli-commands/src/generate-adapter.ts`
- [x] `T055` `[US5]` Update `sitespec deploy` command to support `--provider <cloudflare|vercel|netlify>` with environment validation in `packages/cli-commands/src/deploy-adapter.ts`
- [x] `T056` `[US5]` Register new commands and adapter flags in CLI entry point `packages/cli-commands/src/index.ts`

---

## Phase 8: Polish & Documentation (POLISH)

**Purpose**: Final cleanups, documentation, and operational validation.

- [x] `T057` `[P]` `[POLISH]` Create sample canonical SiteSpec fixtures for golden testing in `fixtures/golden-sitespec/`
- [x] `T058` `[P]` `[POLISH]` Write developer documentation for authoring third-party adapters in `docs/authoring-adapters.md`
- [x] `T059` `[POLISH]` Run full monorepo typecheck and test suite verification (`npm run test` across all packages)

---

## Dependencies & Completion Order

```mermaid
flowchart TD
    SETUP["Phase 1: Setup Packages"]
    US2_FOUNDATION["Phase 2: Framework & Registry (US2)"]
    M3_GATE["Phase 3: Existing Adapter Migration Gate (M3)"]
    US1_NEXTJS["Phase 4: Next.js Frontend Adapter (US1)"]
    US3_DEPLOY["Phase 5: Vercel & Netlify Deployment (US3)"]
    US4_CMS["Phase 6: Sanity & Payload CMS (US4)"]
    US5_CLI["Phase 7: CLI & Golden Matrix (US5)"]
    POLISH["Phase 8: Polish & Docs"]

    SETUP --> US2_FOUNDATION
    US2_FOUNDATION --> M3_GATE
    M3_GATE --> US1_NEXTJS
    M3_GATE --> US3_DEPLOY
    M3_GATE --> US4_CMS
    US1_NEXTJS --> US5_CLI
    US3_DEPLOY --> US5_CLI
    US4_CMS --> US5_CLI
    US5_CLI --> POLISH
```

### Parallel Execution Possibilities
- Once **Phase 3 (M3 Migration Gate)** is verified, **Phase 4 (Next.js)**, **Phase 5 (Vercel/Netlify)**, and **Phase 6 (Sanity/Payload)** can be developed in parallel across packages since they share no overlapping files and adhere to the established Phase 2 contracts.
- In Phase 5, Vercel and Netlify adapters can be built in parallel.
- In Phase 6, Sanity and Payload adapters can be built in parallel.

