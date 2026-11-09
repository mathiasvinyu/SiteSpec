# Tasks: Phase 7 Automated Deployment & Cloud Infrastructure

**Input**: Design documents from `/specs/015-automated-cloud-deployment/`  
**Prerequisites**: `plan.md`, `spec.md`, `research.md`, `data-model.md`, `contracts/deployment-contracts.ts`, `quickstart.md`

## Format: `[ID] [P?] [Story] Description`
- **[P]**: Can run in parallel (different files, no dependencies)
- **[Story]**: User story identifier (`[US1]`, `[US2]`, `[US3]`)
- Every task includes explicit target file paths.

---

## Phase 1: Setup (Shared Infrastructure)

**Purpose**: Project setup and foundational type definitions for deployment adapters and quality audits.

- [X] T001 [P] Define core TypeScript types for deployment profiles, edge providers, and quality budgets in packages/deployment-adapter/src/types.ts
- [X] T002 [P] Export deployment types and contracts from packages/deployment-adapter/src/index.ts
- [X] T003 Verify build integrity and compile packages/deployment-adapter using pnpm build

---

## Phase 2: Foundational (Blocking Prerequisites)

**Purpose**: Core Zod validation schemas and shared pre-flight validation utilities across all deployment adapters.

- [X] T004 [P] Implement Zod schemas for DeploymentProfileSpec and QualityBudgetSpec in packages/deployment-adapter/src/schema.ts
- [X] T005 [P] Implement shared PreflightValidator verifying build output directories, routes, and secret references in packages/deployment-adapter/src/preflight-validator.ts
- [X] T006 [P] Add unit test suite validating deployment profile schemas and preflight checks in packages/deployment-adapter/tests/schema.test.ts

**Checkpoint**: Foundational schemas and preflight validators active. Cloud adapter implementations can begin.

---

## Phase 3: User Story 1 - One-Click Edge Cloud Deployment Adapters (Priority: P1) 🎯 MVP

**Goal**: Enable SiteSpec to compile declarative edge configuration files (`wrangler.toml` for Cloudflare, `vercel.json` for Vercel, `netlify.toml` for Netlify) and package build artifacts for zero-config edge publishing.

**Independent Test**: Generate deployment configurations from a profile for Cloudflare, Vercel, and Netlify; verify platform-specific syntax, route rules, and preflight validation pass.

### Tests for User Story 1
- [X] T007 [P] [US1] Unit test for Cloudflare Pages adapter in packages/cloudflare-adapter/tests/deployment.test.ts
- [X] T008 [P] [US1] Unit test for Vercel deployment adapter in packages/vercel-adapter/tests/deployment.test.ts
- [X] T009 [P] [US1] Unit test for Netlify deployment adapter in packages/netlify-adapter/tests/deployment.test.ts

### Implementation for User Story 1
- [X] T010 [P] [US1] Implement CloudflarePagesAdapter generating wrangler.toml, _headers, and _redirects in packages/cloudflare-adapter/src/cloudflare-pages-adapter.ts
- [X] T011 [P] [US1] Export CloudflarePagesAdapter from packages/cloudflare-adapter/src/index.ts
- [X] T012 [P] [US1] Implement VercelDeployAdapter generating vercel.json with security headers and rewrites in packages/vercel-adapter/src/vercel-deploy-adapter.ts
- [X] T013 [P] [US1] Export VercelDeployAdapter from packages/vercel-adapter/src/index.ts
- [X] T014 [P] [US1] Implement NetlifyDeployAdapter generating netlify.toml and header policies in packages/netlify-adapter/src/netlify-deploy-adapter.ts
- [X] T015 [P] [US1] Export NetlifyDeployAdapter from packages/netlify-adapter/src/index.ts

**Checkpoint**: User Story 1 (Edge Cloud Deployment Adapters) fully functional and testable independently as the Phase 7 MVP.

---

## Phase 4: User Story 2 - Automated Build-Time Lighthouse & Quality Budget CI (Priority: P2)

**Goal**: Implement an automated build-time quality audit engine enforcing strict performance ($\ge 95$), accessibility ($= 100$), SEO ($= 100$), and best practices ($\ge 95$) budgets, blocking sub-standard releases.

**Independent Test**: Run the QualityAuditEngine over compiled site artifacts; confirm compliant sites pass with structured reports, and confirm simulated accessibility/SEO regressions halt deployment.

### Tests for User Story 2
- [X] T016 [P] [US2] Unit test for quality audit engine and budget enforcement in packages/deployment-adapter/tests/quality-budget.test.ts

### Implementation for User Story 2
- [X] T017 [US2] Implement QualityAuditEngine calculating accessibility, performance, and SEO scores against budgets in packages/deployment-adapter/src/quality-audit-engine.ts
- [X] T018 [US2] Export QualityAuditEngine from packages/deployment-adapter/src/index.ts
- [X] T019 [US2] Implement CI reporting utility generating structured JSON and Markdown audit summaries in packages/deployment-adapter/src/audit-reporter.ts

**Checkpoint**: User Stories 1 and 2 functional and testable independently.

---

## Phase 5: User Story 3 - Production Environment & Secret Management Binding (Priority: P3)

**Goal**: Enable declarative secret binding, webhook key mapping, and custom domain route configurations across preview and production environments without exposing plaintext credentials.

**Independent Test**: Declare a profile with secret bindings (`$ZAPIER_WEBHOOK`, `$AUTH_SECRET`), run adapter packaging, and verify correct environment variable placeholders are wired into deployment manifests.

### Tests for User Story 3
- [X] T020 [P] [US3] Unit test for secret binding resolution across deployment adapters in packages/deployment-adapter/tests/secret-binding.test.ts

### Implementation for User Story 3
- [X] T021 [US3] Implement SecretBindingResolver safely mapping environment secrets to provider configs in packages/deployment-adapter/src/secret-binding-resolver.ts
- [X] T022 [US3] Integrate secret binding resolver into Cloudflare, Vercel, and Netlify adapters in packages/deployment-adapter/src/index.ts

**Checkpoint**: All three User Stories fully functional and independently verifiable.

---

## Phase 6: Polish & Cross-Cutting Concerns

**Purpose**: Validation, fixtures, documentation, and roadmap completion.

- [X] T023 [P] Add Phase 7 deployment profile fixtures (Cloudflare, Vercel, Netlify with quality budgets) in tests/fixtures/deployment-profiles.json
- [X] T024 Execute quickstart validation scenarios and full monorepo test suite via npx vitest run
- [X] T025 Update ROADMAP.md reflecting Phase 7 automated deployment completion and platform milestone achievement in ROADMAP.md
