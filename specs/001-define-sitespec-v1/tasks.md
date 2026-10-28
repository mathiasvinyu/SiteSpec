---
description: "Task list for Define SiteSpec v1 implementation"
---

# Tasks: Define SiteSpec v1 (`001-define-sitespec-v1`)

**Input**: Design documents from `/specs/001-define-sitespec-v1/` (`plan.md`, `spec.md`, `research.md`, `data-model.md`, `contracts/`, `quickstart.md`)

**Prerequisites**: `plan.md` (required), `spec.md` (required for user stories), `research.md`, `data-model.md`, `contracts/sitespec.schema.json`, `contracts/validator-and-adapter-api.md`

**Tests**: Included per `Constitution Section 10` (Golden Snapshot Testing & Schema Migration Coverage) and `spec.md` Independent Test scenarios.

**Organization**: Tasks are grouped by user story (`US1`–`US4`) to enable independent implementation and testing of each increment.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: Can run in parallel (different files, no dependencies on incomplete tasks)
- **[Story]**: Which user story this task belongs to (`[US1]`, `[US2]`, `[US3]`, `[US4]`)
- Exact file paths and verbatim `data-model.md` constraints are included in every task description

---

## Phase 1: Setup (Shared Infrastructure)

**Purpose**: Initialize standalone TypeScript project (`Node.js >= 20`, ES2022) with zero outer-layer dependencies (`Constitution Section 4.2`).

- [X] T001 Create project directory structure (`src/types/`, `src/schema/`, `src/canonical/`, `src/validator/`, `src/governance/`, `src/cli/`, `schemas/v1/`, `examples/`, `tests/unit/`, `tests/contract/`, `tests/integration/`) per `specs/001-define-sitespec-v1/plan.md`
- [X] T002 Initialize `package.json` with `zod`, `zod-to-json-schema`, `yaml`, `typescript`, and `vitest` dependencies and `sitespec` CLI bin entry in `package.json`
- [X] T003 [P] Configure strict TypeScript compiler options (`strict: true`, `target: "ES2022"`, `moduleResolution: "Bundler"`) in `tsconfig.json`
- [X] T004 [P] Configure Vitest test runner and execution thresholds (`< 3s` suite budget) in `vitest.config.ts`

---

## Phase 2: Foundational (Blocking Prerequisites)

**Purpose**: Core domain types, primitive identifier validators, diagnostic structures, and WCAG colour math required by all user stories.

**⚠️ CRITICAL**: No user story work can begin until this phase is complete.

- [X] T005 Define canonical TypeScript interfaces and enumerations for all 14 SiteSpec v1 entities (`SiteSpecV1`, `Metadata`, `Site`, `Business`, `DesignSystem`, `ContentModel`, `ContentType`, `FieldDefinition`, `Taxonomy`, `Relationship`, `PageTemplate`, `Page`, `ComponentInstance`, `Navigation`, `Form`, `AssetDescriptor`, `DeploymentProfile`) and diagnostic types (`ValidationStage`, `DiagnosticSeverity`, `ValidationDiagnostic`, `ValidationResult`) in `src/types/sitespec.ts`
- [X] T006 [P] Implement primitive Zod schemas and regex validators (`KebabId` matching `^[a-z][a-z0-9-]{1,62}[a-z0-9]$`, `CamelId` matching `^[a-z][a-zA-Z0-9]{1,63}$`, `SemVer` matching `^(0|[1-9]\d*)\.(0|[1-9]\d*)\.(0|[1-9]\d*)$`, `SpecVersion` matching `^1\.\d+\.\d+$`, `Sha256Digest` matching `^sha256:[a-f0-9]{64}$`, `BCP47Tag`, and `ExtensionsEnvelope` with property names matching `^x-[a-z0-9-]+$`) in `src/schema/primitives.ts`
- [X] T007 [P] Implement sRGB hex (`#RRGGBB`) and `oklch(...)` relative luminance and WCAG 2.1 contrast ratio calculator (`WCAG-AA` $\ge 4.5:1$, `WCAG-AAA` $\ge 7.0:1$) in `src/validator/wcag-contrast.ts`

**Checkpoint**: Foundation ready — user story implementation can now begin.

---

## Phase 3: User Story 1 - Author and Validate a Complete Business Website Blueprint (Priority: P1) 🎯 MVP

**Goal**: Enable authoring a complete multi-page business website in a single SiteSpec v1 document and validating 100% of its syntactic (`VAL-SYN`), referential (`VAL-REF`), and domain consistency (`VAL-CON`) rules with path-addressed diagnostics (`error` and `warning`).

**Independent Test**: Author the complete Veridian Peak Advisory specification in `examples/veridian-peak-advisory.sitespec.yaml` and run the three-stage validator to confirm zero errors across `VAL-SYN`, `VAL-REF`, and `VAL-CON`, while verifying that broken cross-references, cycles, contrast failures, and implementation leaks fail with exact JSONPath diagnostics.

### Tests for User Story 1

- [X] T008 [P] [US1] Create unit tests for WCAG 2.1 contrast calculation (`WCAG-AA` 4.5:1 and `WCAG-AAA` 7.0:1 thresholds across sRGB hex and OKLCH) in `tests/unit/wcag-contrast.test.ts`
- [X] T009 [P] [US1] Create integration tests for all 16 validation rules (`VAL-SYN-001..005`, `VAL-REF-001..004`, `VAL-CON-001..007`) including negative fixtures for implementation leakage, unrecognized component props, nested composite fields, dangling IDs, cyclic hierarchies, and route collisions in `tests/integration/validation-rules.test.ts`

### Implementation for User Story 1

- [X] T010 [P] [US1] Implement `Metadata` Zod schema (`id: KebabId`, `version: SemVer`, `status: "draft" | "in_review" | "approved" | "archived"`, `createdAt`, `updatedAt`, `contentHash: Sha256Digest`, `authors` non-empty array, conditional `approval: { approvedBy, approvedAt }` mandatory when `status === "approved"`, `description?`) in `src/schema/metadata.ts`
- [X] T011 [P] [US1] Implement `Site` (`id`, `name`, `tagline?`, `primaryDomain`, `locales: { default, supported }`, `audiences` non-empty array, `goals` non-empty array with `priority: "primary" | "secondary"`, `seo`, `compliance` with `accessibilityTarget: "WCAG-2.1-AA" | "WCAG-2.1-AAA"`, `extensions?`) and `Business` (`legalName`, `brandName`, `industry`, `foundedYear?: 1800..2100`, `summary`, `valueProposition`, `brandVoice`, `contacts`, `socialProfiles?`, `trustSignals?` with `category: "certification" | "accreditation" | "metric" | "award" | "guarantee"`, `extensions?`) Zod schemas in `src/schema/site-business.ts`
- [X] T012 [P] [US1] Implement `DesignSystem` Zod schema (`brand` with `visualDensity: "spacious" | "balanced" | "compact"`, `surfaceStyle: "flat" | "subtle-elevation" | "bordered" | "glass"`, `cornerStyle: "sharp" | "rounded" | "pill"`; `colors` with `contrastTarget: "WCAG-AA" | "WCAG-AAA"`, `palette`, and `semantic.light` requiring all 22 semantic colour tokens; `typography`; `spacing`; `layout` with `columns: 1..24` and `breakpoints: { sm, md, lg, xl, "2xl" }`; `effects` with structured `elevation` tokens `{ offsetY, blur, spread, color, opacity }` and `motion` requiring `respectReducedMotion: true`) in `src/schema/design-system.ts`
- [X] T013 [P] [US1] Implement `ContentModel` Zod schema (`contentTypes` with `kind: "collection" | "singleton"`, `routeable: boolean`, `identifierField: CamelId`, conditional `slugField: CamelId`; 18 canonical field types `shortText | longText | richText | slug | email | url | phone | integer | decimal | boolean | date | dateTime | time | enum | media | object | repeater | flexibleBlocks | locationPoint` with `multiple?: boolean`, `subFields` on `object`/`repeater`, `blocks: [{ id, label, fields }]` on `flexibleBlocks`, and maximum composite nesting depth of 1; `taxonomies` with `selectionCardinality: "single" | "multiple"`; `relationships` with `cardinality: "oneToOne" | "oneToMany" | "manyToOne" | "manyToMany"` and `onDelete: "restrict" | "setNull" | "cascade"`; and `seedEntries?`) in `src/schema/content-model.ts`
- [X] T014 [P] [US1] Implement strict per-component contract registry (`ComponentContractRegistry`) enforcing closed `.strict()` `props` schemas and allowed `dataBindings` slots (`source: "contentType" | "currentPageItem" | "business" | "taxonomy" | "form"`, `mode: "collection" | "single" | "related"`, `filter` with `operator: "eq" | "neq" | "in" | "contains" | "exists"`, `sort`, `limit`, `fieldMapping`) for all 20 canonical `componentType` tokens across the 6 component categories in `src/schema/components.ts`
- [X] T015 [P] [US1] Implement `PageTemplate` (`regions` with `id: "header" | "hero" | "main" | "sidebar" | "beforeFooter" | "footer"` and `disposition: "fullBleed" | "contained" | "twoColumnAsymmetric" | "splitScreen"`, `chrome`), `Page` (`kind: "static" | "collectionIndex" | "collectionDetail" | "taxonomyArchive" | "system"`, `path`, `routePattern?`, `isHome`, `templateId`, `seo`, `sections`), `Navigation` (`placement: "primaryHeader" | "utilityHeader" | "footerColumns" | "mobileDrawer" | "legalFooter"`, recursive `NavigationItem`), `Form` (`intent: "leadCapture" | "contactInquiry" | "bookingRequest" | "newsletterSignup"`, `fields`, `consent`, `submissionPolicy`), `AssetDescriptor` (`kind: "image" | "vector" | "video" | "document"`, `logicalPath`, `altText`, `dimensions?`), and `DeploymentProfile` (`renderingMode: "static" | "staticWithIncrementalRebuild" | "hybrid" | "server"`, `requiredCapabilities`, `redirects?`, `securityPosture`) Zod schemas in `src/schema/pages-navigation.ts`
- [X] T016 [US1] Assemble root `SiteSpecV1Schema` enforcing the 9 mandatory root sections (`specVersion`, `metadata`, `site`, `business`, `designSystem`, `contentModel`, `pageTemplates`, `pages`, `navigation`) and 4 optional root sections (`forms`, `assets`, `deploymentProfiles`, `extensions`) with `.strict()` in `src/schema/index.ts`
- [X] T017 [US1] Implement Stage 1 Syntactic Validator (`VAL-SYN-001` required root sections, `VAL-SYN-002` `^1.0.0` version check, `VAL-SYN-003` `KebabId`/`CamelId` format checks, `VAL-SYN-004` strict per-component `props`/`dataBindings` contracts and composite field max nesting depth of 1, and `VAL-SYN-005` scanner blocking `astro_*`, `acf_*`, `wordpress_*`, `wp_*`, `graphql_*`, `cloudflare_*`, `tailwind_*`, `field_*`, `group_*`, framework directives `client:load`/`use client`/`v-if`/`className`, GraphQL queries, CMS shortcodes, and raw HTML/script tags in `richText`) in `src/validator/stage1-syntactic.ts`
- [X] T018 [US1] Implement Stage 2 Referential Integrity Validator (`VAL-REF-001` global and scoped ID uniqueness, `VAL-REF-002` cross-entity reference resolution across `templateId`, `parentId`, `breadcrumbParentId`, `contentTypeId`, `taxonomyId`, `relationships`, `navigation`, `formId`, and `assetId`, `VAL-REF-003` data-binding `fieldMapping`/`filter`/`sort` resolution against bound `contentType` fields and `relationships`, and `VAL-REF-004` 3-color DFS cycle detection across `page.parentId`, `navigationItem.children`, and `taxonomy.terms`) in `src/validator/stage2-referential.ts`
- [X] T019 [US1] Implement Stage 3 Domain Consistency Validator (`VAL-CON-001` single static homepage at `/`, `VAL-CON-002` static and dynamic route collision detection, `VAL-CON-003` routeable `contentType` `slugField` and `collectionDetail` page completeness, `VAL-CON-004` BCP-47 default/supported locale consistency, `VAL-CON-005` WCAG contrast verification across required semantic colour pairs, `VAL-CON-006` `seedEntries` field/validation/relationship/taxonomy conformance, and `VAL-CON-007` non-blocking `warning` diagnostics for unreferenced `assets`, empty collection `seedEntries`, and `seo.description` length outside 50–160 chars) in `src/validator/stage3-consistency.ts`
- [X] T020 [US1] Implement `validateSiteSpec` pipeline orchestrator combining Stages 1–3 and computing `valid` (`errors.length === 0`) and `readyForGeneration` in `src/validator/index.ts`
- [X] T021 [US1] Author the complete, canonical Veridian Peak Advisory reference website specification in `examples/veridian-peak-advisory.sitespec.yaml` and golden validation test in `tests/integration/veridian-peak.test.ts`

**Checkpoint**: User Story 1 is complete and independently verifiable via `vitest`.

---

## Phase 4: User Story 2 - Review and Approve Website Blueprint Before Generation (Priority: P2)

**Goal**: Enable deterministic YAML/JSON serialization, canonical content hashing (`metadata.contentHash`), and lifecycle approval verification (`draft → in_review → approved`) so stakeholders can diff, review, and cryptographically sign off on a blueprint prior to generation.

**Independent Test**: Format `examples/veridian-peak-advisory.sitespec.yaml` to canonical YAML and canonical JSON, verify both produce the identical `sha256` `metadata.contentHash`, and verify that tampering with any field invalidates an approved specification's hash check.

### Tests for User Story 2

- [X] T022 [P] [US2] Create unit tests for canonical YAML/JSON serialization, key-order normalization, `computeContentHash` equivalence between YAML and JSON, and `status: "approved"` hash/approval gate verification in `tests/unit/canonical-hash.test.ts`

### Implementation for User Story 2

- [X] T023 [P] [US2] Implement RFC 8785-style canonical JSON normalizer (recursive lexicographical key sorting, NFC Unicode normalization, volatile timestamp/hash exclusion) and `computeContentHash(spec)` returning `sha256:<64-hex>` in `src/canonical/hash.ts`
- [X] T024 [US2] Implement YAML 1.2 Core Schema parser (`parseSiteSpec`) and deterministic formatter (`formatSiteSpec(spec, "yaml" | "json")`) with automatic `metadata.contentHash` population in `src/canonical/serializer.ts`
- [X] T025 [US2] Integrate `verifyContentHash` option and `status: "approved"` governance gate (`approval.approvedBy`, `approval.approvedAt`, and matching `contentHash`) into `validateSiteSpec` in `src/validator/index.ts`

**Checkpoint**: User Stories 1 and 2 are complete and independently verifiable.

---

## Phase 5: User Story 3 - Compile Identical Specification Across Multiple Target Adapters (Priority: P3)

**Goal**: Verify before artefact emission that an approved SiteSpec v1 document is 100% compatible with any target adapter stack (`frontend`, `cms`, `dataLayer`, `deployment`) via deterministic Capability Pre-Flight checking (`checkAdapterCompatibility`).

**Independent Test**: Evaluate `examples/veridian-peak-advisory.sitespec.yaml` against two distinct stack capability manifests (Stack A: Astro + WordPress/ACF + WPGraphQL + Cloudflare; Stack B: Next.js + Sanity + Vercel) and against an intentionally restricted manifest to confirm deterministic pass/fail reporting.

### Tests for User Story 3

- [X] T026 [P] [US3] Create multi-stack adapter capability pre-flight contract tests and fixture manifests (`tests/fixtures/manifests/stack-astro-wp.json` and `tests/fixtures/manifests/stack-nextjs-sanity.json`) in `tests/contract/adapter-capabilities.test.ts`

### Implementation for User Story 3

- [X] T027 [US3] Implement `checkAdapterCompatibility(spec, manifest)` comparing `specVersion` SemVer compatibility, active `componentType` usage, active `field.type` usage, `deploymentProfiles[].renderingMode`, and `requiredCapabilities` against `AdapterCapabilityManifest` in `src/governance/capabilities.ts`

**Checkpoint**: User Stories 1, 2, and 3 are complete and independently verifiable.

---

## Phase 6: User Story 4 - Evolve Specification Schema Without Breaking Existing Websites (Priority: P4)

**Goal**: Guarantee 5–10 year specification longevity through deterministic JSON Schema Draft 2020-12 export, lossless forward-migration transforms (`migrateSpec`), and `extensions` envelope preservation.

**Independent Test**: Export `schemas/v1/sitespec.schema.json` from the canonical model, validate `v1.0.0` documents under simulated `v1.1.0` minor rules, and verify `migrateSpec` preserves all core fields and `x-*` extensions losslessly.

### Tests for User Story 4

- [X] T028 [P] [US4] Create unit and contract tests for deterministic JSON Schema export (`schemas/v1/sitespec.schema.json`), `migrateSpec` forward migration (`1.0.0 -> 1.1.0`), and `extensions` envelope preservation in `tests/unit/migration.test.ts` and `tests/contract/schema-export.test.ts`

### Implementation for User Story 4

- [X] T029 [P] [US4] Implement deterministic JSON Schema Draft 2020-12 exporter (`exportJsonSchema()`) in `src/schema/index.ts` and generate `schemas/v1/sitespec.schema.json`
- [X] T030 [US4] Implement forward-compatible schema migration registry and `migrateSpec(rawSpec, targetVersion)` with post-migration validation and `contentHash` recalculation in `src/governance/migration.ts`

**Checkpoint**: All 4 user stories are complete and independently testable.

---

## Phase 7: Polish & Cross-Cutting Concerns

**Purpose**: Public library barrel export, `sitespec` CLI commands (`validate`, `hash`, `check-compat`, `export-schema`), and end-to-end `quickstart.md` verification.

- [X] T031 Export all public types and functions (`validateSiteSpec`, `computeContentHash`, `parseSiteSpec`, `formatSiteSpec`, `checkAdapterCompatibility`, `migrateSpec`, `exportJsonSchema`) from `src/index.ts`
- [X] T032 Implement `sitespec` CLI (`validate`, `hash`, `check-compat`, `export-schema` subcommands with `--verify-hash`, `--strict-warnings`, `--write`, and `--json` flags) in `src/cli/sitespec.ts`
- [X] T033 Execute all end-to-end validation scenarios in `specs/001-define-sitespec-v1/quickstart.md` (`npm run build`, `npm test`, `npx sitespec validate`, `npx sitespec check-compat`, `npx sitespec export-schema`) and verify zero errors

---

## Dependencies & Execution Order

### Phase Dependencies

- **Phase 1 (Setup)**: No dependencies — can start immediately (`T001`–`T004`).
- **Phase 2 (Foundational)**: Depends on Phase 1 — blocks all user stories (`T005`–`T007`).
- **Phase 3 (US1 - P1 MVP)**: Depends on Phase 2 (`T008`–`T021`).
- **Phase 4 (US2 - P2)**: Depends on Phase 2 and integrates with `validateSiteSpec` from US1 (`T022`–`T025`).
- **Phase 5 (US3 - P3)**: Depends on Phase 2 (`T026`–`T027`); can run in parallel with US2 or US4 once `SiteSpecV1` types exist.
- **Phase 6 (US4 - P4)**: Depends on US1 root schema (`T016`) and US2 content hasher (`T023`) (`T028`–`T030`).
- **Phase 7 (Polish & CLI)**: Depends on US1–US4 completion (`T031`–`T033`).

### User Story Dependency Graph

```mermaid
flowchart TD
    P1["Phase 1: Setup (T001-T004)"] --> P2["Phase 2: Foundational (T005-T007)"]
    P2 --> US1["Phase 3: US1 - Author & Validate Blueprint (T008-T021) 🎯 MVP"]
    US1 --> US2["Phase 4: US2 - Blueprint Review, Serialization & Hashing (T022-T025)"]
    P2 --> US3["Phase 5: US3 - Multi-Adapter Capability Pre-Flight (T026-T027)"]
    US1 --> US4["Phase 6: US4 - Schema Export & Forward Migration (T028-T030)"]
    US2 --> US4
    US2 --> P7["Phase 7: CLI, Exports & Quickstart Verification (T031-T033)"]
    US3 --> P7
    US4 --> P7
```

### Parallel Opportunities

- **Setup (Phase 1)**: `T003` (`tsconfig.json`) and `T004` (`vitest.config.ts`) can run in parallel.
- **Foundational (Phase 2)**: `T006` (`src/schema/primitives.ts`) and `T007` (`src/validator/wcag-contrast.ts`) can run in parallel after `T005`.
- **User Story 1 (Phase 3)**:
  - Tests `T008` and `T009` can run in parallel.
  - Domain schema modules `T010`, `T011`, `T012`, `T013`, `T014`, and `T015` operate on separate files in `src/schema/` and can all be implemented in parallel before `T016`.
- **Cross-Story Parallelism**: `US3` (`T026`–`T027` in `src/governance/capabilities.ts`) has no dependency on `US2` and can be built in parallel with `US2` (`T022`–`T025` in `src/canonical/`).

---

## Parallel Example: User Story 1 Schema Modules

```bash
# Implement all 6 domain schema files in parallel after Phase 2 completes:
Task T010: "Implement Metadata Zod schema in src/schema/metadata.ts"
Task T011: "Implement Site and Business Zod schemas in src/schema/site-business.ts"
Task T012: "Implement DesignSystem Zod schema in src/schema/design-system.ts"
Task T013: "Implement ContentModel Zod schema in src/schema/content-model.ts"
Task T014: "Implement strict per-component contract registry in src/schema/components.ts"
Task T015: "Implement PageTemplate, Page, Navigation, Form, AssetDescriptor, and DeploymentProfile Zod schemas in src/schema/pages-navigation.ts"
```

---

## Implementation Strategy

### MVP First (User Story 1 Only)

1. Complete **Phase 1: Setup** (`T001`–`T004`).
2. Complete **Phase 2: Foundational** (`T005`–`T007`).
3. Complete **Phase 3: User Story 1** (`T008`–`T021`).
4. **STOP and VALIDATE**: Run `vitest` on `tests/integration/veridian-peak.test.ts` and `tests/integration/validation-rules.test.ts` to verify the complete SiteSpec v1 domain model and Three-Stage Validation Pipeline.

### Incremental Delivery

1. **Increment 1 (US1)**: Full SiteSpec v1 schema + 3-stage validator (`VAL-SYN`, `VAL-REF`, `VAL-CON`) + Veridian Peak golden blueprint.
2. **Increment 2 (US2)**: Deterministic YAML/JSON canonical serializer + `sha256` content hashing + approval lifecycle verification.
3. **Increment 3 (US3)**: Multi-stack Adapter Capability Pre-Flight verifier (`checkAdapterCompatibility`).
4. **Increment 4 (US4 + Polish)**: JSON Schema Draft 2020-12 exporter + forward schema migrator (`migrateSpec`) + `sitespec` CLI.

