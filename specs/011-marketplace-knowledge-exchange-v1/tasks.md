# Tasks: Marketplace & Knowledge Exchange v1

**Input**: Design documents from `/specs/011-marketplace-knowledge-exchange-v1/`
**Prerequisites**: [plan.md](file:///Volumes/Sandbox/SiteSpec/specs/011-marketplace-knowledge-exchange-v1/plan.md), [spec.md](file:///Volumes/Sandbox/SiteSpec/specs/011-marketplace-knowledge-exchange-v1/spec.md), [data-model.md](file:///Volumes/Sandbox/SiteSpec/specs/011-marketplace-knowledge-exchange-v1/data-model.md), [research.md](file:///Volumes/Sandbox/SiteSpec/specs/011-marketplace-knowledge-exchange-v1/research.md), [contracts/marketplace-contracts.md](file:///Volumes/Sandbox/SiteSpec/specs/011-marketplace-knowledge-exchange-v1/contracts/marketplace-contracts.md), [quickstart.md](file:///Volumes/Sandbox/SiteSpec/specs/011-marketplace-knowledge-exchange-v1/quickstart.md)

## Format: `[ID] [P?] [Story] Description`

- **[P]**: Can run in parallel (different files, no dependencies)
- **[Story]**: Which user story this task belongs to (e.g., US1, US2, US3, US4)
- Include exact file paths in descriptions

---

## Phase 1: Setup (Shared Monorepo Infrastructure)

**Purpose**: Package scaffold and configuration for all 10 marketplace domain packages

- [X] T001 [P] Create package manifest for `packages/marketplace-core/package.json` with build scripts and workspace dependencies
- [X] T002 [P] Create package manifest for `packages/marketplace-registry/package.json` with build scripts and workspace dependencies
- [X] T003 [P] Create package manifest for `packages/marketplace-discovery/package.json` with build scripts and workspace dependencies
- [X] T004 [P] Create package manifest for `packages/marketplace-publishing/package.json` with build scripts and workspace dependencies
- [X] T005 [P] Create package manifest for `packages/marketplace-validation/package.json` with build scripts and workspace dependencies
- [X] T006 [P] Create package manifest for `packages/marketplace-governance/package.json` with build scripts and workspace dependencies
- [X] T007 [P] Create package manifest for `packages/accelerator-distribution/package.json` with build scripts and workspace dependencies
- [X] T008 [P] Create package manifest for `packages/asset-lineage/package.json` with build scripts and workspace dependencies
- [X] T009 [P] Create package manifest for `packages/organization-libraries/package.json` with build scripts and workspace dependencies
- [X] T010 [P] Create package manifest for `packages/marketplace-recommendation/package.json` with build scripts and workspace dependencies
- [X] T011 [P] Create TypeScript build configurations `tsconfig.json` for all 10 new packages under `packages/`

---

## Phase 2: Foundational (Blocking Core Models & Contracts)

**Purpose**: Base types, entity models, schema definitions, and validation rules that MUST be complete before ANY user story can execute

**⚠️ CRITICAL**: No user story implementation can proceed until these foundational types and schemas are in place

- [X] T012 [P] Implement core TypeScript enums and types (`AssetType`, `PublisherTier`, `VisibilityScope`, `AssetLifecycleStatus`) in `packages/marketplace-core/src/types.ts`
- [X] T013 [P] Define `MarketplaceAsset` and `AssetMetadata` interfaces and Zod schemas in `packages/marketplace-core/src/asset.ts`
- [X] T014 [P] Define `AssetVersion`, `AssetPayload`, and `CompatibilityConstraint` models in `packages/marketplace-core/src/version.ts`
- [X] T015 [P] Implement package packaging utilities, bundle hashing (SHA-256), and bundle extraction in `packages/marketplace-core/src/packager.ts`
- [X] T016 Export all core models, types, and utilities from `packages/marketplace-core/src/index.ts`
- [X] T017 [P] Add contract unit tests for core asset serialization, integrity checks, and validation schemas in `packages/marketplace-core/test/asset.test.ts`

**Checkpoint**: Core domain models ready - User Story 1 (Publishing & Validation) can now begin

---

## Phase 3: User Story 1 - Publish and Validate a Specification Asset (Priority: P1) 🎯 MVP

**Goal**: Enable publishers to package, validate, submit for governance review, and publish specification assets (Accelerators, Blueprints, Content Models, Design Systems) with strict pre-publication checks.

**Independent Test**: Package a valid SiteSpec accelerator asset, run structural schema, governance, and compatibility checks, and successfully register a published version with audit log and version record.

### Implementation for User Story 1

- [X] T018 [P] [US1] Implement structural schema validator for assets in `packages/marketplace-validation/src/schema-validator.ts`
- [X] T019 [P] [US1] Implement governance rule compliance checker (Constitution & policy rules) in `packages/marketplace-validation/src/governance-validator.ts`
- [X] T020 [P] [US1] Implement compatibility matrix validator against SiteSpec versions in `packages/marketplace-validation/src/compatibility-validator.ts`
- [X] T021 [US1] Implement composite `MarketplaceValidator` orchestrating all validation stages in `packages/marketplace-validation/src/validator.ts`
- [X] T022 [US1] Export validation engine from `packages/marketplace-validation/src/index.ts`
- [X] T023 [P] [US1] Add unit tests for schema, governance, and compatibility validation in `packages/marketplace-validation/test/validator.test.ts`
- [X] T024 [P] [US1] Implement publication lifecycle state machine (`Draft` → `Under Review` → `Approved` → `Published` → `Deprecated`) in `packages/marketplace-publishing/src/lifecycle.ts`
- [X] T025 [US1] Implement publication submission and review coordinator in `packages/marketplace-publishing/src/submission.ts`
- [X] T026 [US1] Implement automated changelog and version release generator in `packages/marketplace-publishing/src/release.ts`
- [X] T027 [US1] Export publishing services from `packages/marketplace-publishing/src/index.ts`
- [X] T028 [P] [US1] Add unit tests for publishing lifecycle and submission flow in `packages/marketplace-publishing/test/publishing.test.ts`
- [X] T029 [P] [US1] Implement in-memory and persistent catalog store in `packages/marketplace-registry/src/store.ts`
- [X] T030 [US1] Implement `MarketplaceRegistry` supporting registration, lookup, status updates, and deprecation in `packages/marketplace-registry/src/registry.ts`
- [X] T031 [US1] Export registry services from `packages/marketplace-registry/src/index.ts`
- [X] T032 [P] [US1] Add unit tests for asset registration, version increments, and store queries in `packages/marketplace-registry/test/registry.test.ts`
- [X] T033 [US1] Integrate publishing and validation into `sitespec marketplace publish` CLI command in `packages/cli-commands/src/marketplace-publish.ts`

**Checkpoint**: At this point, User Story 1 is fully functional. Valid assets can be packaged, validated, reviewed, and published to the registry.

---

## Phase 4: User Story 2 - Discover, Inspect, and Install Assets across Scopes (Priority: P2)

**Goal**: Enable consumers to search, filter across visibility scopes (Global, Private Org, Team), inspect metadata/reviews, and install or update assets in target projects.

**Independent Test**: Search for published assets with filters, inspect an asset's full detail record, and execute an installation into a project manifest, verifying dependency recording.

### Implementation for User Story 2

- [X] T034 [P] [US2] Implement search indexer and multi-field query parser in `packages/marketplace-discovery/src/indexer.ts`
- [X] T035 [P] [US2] Implement faceted search filter (industry, type, rating, tier, scope) in `packages/marketplace-discovery/src/filter.ts`
- [X] T036 [US2] Implement asset detail inspection service with badges, reviews, and version histories in `packages/marketplace-discovery/src/inspector.ts`
- [X] T037 [US2] Export discovery and search engine from `packages/marketplace-discovery/src/index.ts`
- [X] T038 [P] [US2] Add unit tests for faceted search, fuzzy query matching, and scope filtering in `packages/marketplace-discovery/test/discovery.test.ts`
- [X] T039 [P] [US2] Implement tenant boundary and scoping policies (`global`, `organization`, `team`) in `packages/organization-libraries/src/policy.ts`
- [X] T040 [US2] Implement `OrganizationLibraryService` for managing private catalog partitions and promotion rules in `packages/organization-libraries/src/library.ts`
- [X] T041 [US2] Export organization library services from `packages/organization-libraries/src/index.ts`
- [X] T042 [P] [US2] Add unit tests for private library access control and cross-tenant isolation in `packages/organization-libraries/test/library.test.ts`
- [X] T043 [P] [US2] Implement project manifest dependency manager in `packages/accelerator-distribution/src/manifest-manager.ts`
- [X] T044 [US2] Implement `AcceleratorDistributionService` supporting `installAsset`, `updateAsset`, `uninstallAsset`, and list installations in `packages/accelerator-distribution/src/distribution.ts`
- [X] T045 [US2] Export accelerator distribution services from `packages/accelerator-distribution/src/index.ts`
- [X] T046 [P] [US2] Add unit tests for installation, project manifest modification, and version updating in `packages/accelerator-distribution/test/distribution.test.ts`
- [X] T047 [US2] Implement `sitespec marketplace search`, `inspect`, and `install` CLI commands in `packages/cli-commands/src/marketplace-consumer.ts`

**Checkpoint**: At this point, User Stories 1 AND 2 work end-to-end. Publishers can publish, and consumers can discover and install across public and private libraries.

---

## Phase 5: User Story 3 - Fork, Specialize, and Track Asset Lineage (Priority: P3)

**Goal**: Allow enterprise and agency teams to fork global/org assets into specialized variants, tracking provenance DAGs and computing structural diffs with upstream parents.

**Independent Test**: Fork an active public accelerator into an organization library, record derivation in the lineage DAG, and compute diffs between upstream updates and downstream variants.

### Implementation for User Story 3

- [X] T048 [P] [US3] Implement immutable DAG lineage model (`nodes`, `edges`, `fork`, `variant`) in `packages/asset-lineage/src/dag.ts`
- [X] T049 [US3] Implement `AssetLineageService` supporting fork recording, graph traversal, and ancestor resolution in `packages/asset-lineage/src/lineage.ts`
- [X] T050 [US3] Implement upstream divergence detector and diff generator interfacing with `@sitespec/blueprint-diff` in `packages/asset-lineage/src/divergence.ts`
- [X] T051 [US3] Implement ASCII / JSON ancestry graph visualizer in `packages/asset-lineage/src/visualizer.ts`
- [X] T052 [US3] Export lineage services from `packages/asset-lineage/src/index.ts`
- [X] T053 [P] [US3] Add unit tests for DAG cycle prevention, lineage recording, and upstream diff computation in `packages/asset-lineage/test/lineage.test.ts`
- [X] T054 [US3] Implement `sitespec marketplace fork` and `sitespec marketplace lineage` CLI commands in `packages/cli-commands/src/marketplace-lineage.ts`

**Checkpoint**: Provenance tracking and organization forking operate with full auditability and upstream diffing.

---

## Phase 6: User Story 4 - Intelligent Asset Recommendation & Guided Discovery (Priority: P4)

**Goal**: Automatically recommend the most relevant accelerators, architectures, and blueprints based on project profile inputs (industry, business goals, audience, archetype).

**Independent Test**: Submit a project profile (e.g. SaaS B2B, lead-gen) and verify that the recommender returns high-affinity, scored assets with rationale statements.

### Implementation for User Story 4

- [X] T055 [P] [US4] Implement affinity weighting algorithm matching industry tags, audience tags, and goals in `packages/marketplace-recommendation/src/scorer.ts`
- [X] T056 [US4] Implement `MarketplaceRecommender` returning ranked assets, confidence scores, and rationales in `packages/marketplace-recommendation/src/recommender.ts`
- [X] T057 [US4] Implement complementary asset suggestion engine (matching content models with design systems) in `packages/marketplace-recommendation/src/complementary.ts`
- [X] T058 [US4] Export recommendation engine from `packages/marketplace-recommendation/src/index.ts`
- [X] T059 [P] [US4] Add unit tests for recommendation scoring, ranking accuracy, and edge cases in `packages/marketplace-recommendation/test/recommender.test.ts`
- [X] T060 [US4] Implement `sitespec marketplace recommend` CLI command in `packages/cli-commands/src/marketplace-recommend.ts`

**Checkpoint**: Recommendation engine reliably scores and guides users to relevant specification assets during project initialization.

---

## Phase 7: Governance Integration & Platform Wiring (Milestones M10 & M11)

**Purpose**: Tie marketplace operations into SiteSpec's review workflows, approval engine, timeline explorer, and audit trail.

- [X] T061 [P] Implement `MarketplaceGovernanceService` linking publication requests to `@sitespec/review-workflow` in `packages/marketplace-governance/src/review-adapter.ts`
- [X] T062 [P] Implement approval gate integration with `@sitespec/approval-engine` in `packages/marketplace-governance/src/approval-adapter.ts`
- [X] T063 [P] Implement audit event dispatcher recording all publication, install, fork, and deprecate events to `@sitespec/audit-trail` in `packages/marketplace-governance/src/audit-adapter.ts`
- [X] T064 [US1] Link version timeline checkpoints into `@sitespec/timeline-engine` in `packages/marketplace-governance/src/timeline-adapter.ts`
- [X] T065 Export governance integrations from `packages/marketplace-governance/src/index.ts`
- [X] T066 [P] Add unit tests for review, approval, and audit dispatching in `packages/marketplace-governance/test/governance.test.ts`
- [X] T067 Wire all marketplace CLI commands into main CLI router in `packages/cli/src/index.ts`

---

## Phase 8: Cross-Industry Validation & Polish (Milestone M12)

**Purpose**: End-to-end verification across 8 benchmark industries and system-wide documentation.

- [X] T068 [P] Create benchmark test fixture accelerators for 8 industries (Legal, Accounting, SaaS, Healthcare, Education, Construction, Agency, Veterinary) in `tests/fixtures/marketplace/`
- [X] T069 Implement cross-organization end-to-end simulation test (Publish → Fork → Customize → Upstream Diff → Install) in `tests/e2e/marketplace-ecosystem.test.ts`
- [X] T070 [P] Create technical documentation for marketplace architecture, schemas, and CLI commands in `docs/marketplace-knowledge-exchange.md`
- [X] T071 Run full monorepo build, linting, and test suite across all packages to verify zero regressions

---

## Dependencies & Execution Order

### Phase Dependencies
- **Setup (Phase 1)**: Can execute immediately.
- **Foundational (Phase 2)**: Depends on Phase 1 - BLOCKS all User Stories.
- **User Story 1 (Phase 3)**: Depends on Phase 2 - Foundational MVP.
- **User Story 2 (Phase 4)**: Depends on Phase 2 & Phase 3 (needs registry to store/retrieve).
- **User Story 3 (Phase 5)**: Depends on Phase 2 & Phase 4 (needs installation & distribution).
- **User Story 4 (Phase 6)**: Depends on Phase 2 & Phase 4 (needs discovery catalog).
- **Governance Integration (Phase 7)**: Depends on Phase 3 & Phase 4.
- **Cross-Industry Validation & Polish (Phase 8)**: Depends on all prior phases.

### Parallel Opportunities
- All package scaffolding (T001–T010) can run in parallel.
- Foundational model definitions (T012–T015) can run in parallel.
- Within US1: Validation components (T018–T020) and Publishing state machine (T024) can run in parallel.
- Within US2: Discovery indexer (T034), library policy (T039), and distribution manifest (T043) can run in parallel.
- All test suites marked [P] can run in parallel.

---

## Implementation Strategy

### MVP First (User Story 1 Only)
1. Complete Phase 1 (Package setup)
2. Complete Phase 2 (Foundational types and packaging)
3. Complete Phase 3 (Validation, Publishing, Registry, and CLI Publish)
4. Validate MVP with `quickstart.md` Scenario A.
5. Deliver governed asset publication capability before expanding consumer flows.

