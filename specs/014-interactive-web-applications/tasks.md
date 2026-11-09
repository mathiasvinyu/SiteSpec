# Tasks: Phase 6 Interactive Web Applications (Beyond Static Sites)

**Input**: Design documents from `/specs/014-interactive-web-applications/`  
**Prerequisites**: `plan.md`, `spec.md`, `research.md`, `data-model.md`, `contracts/interactive-app-contract.ts`, `quickstart.md`

## Format: `[ID] [P?] [Story] Description`
- **[P]**: Can run in parallel (different files, no dependencies)
- **[Story]**: User story identifier (`[US1]`, `[US2]`, `[US3]`)
- Every task includes explicit target file paths.

---

## Phase 1: Setup (Shared Infrastructure)

**Purpose**: Project setup and foundational type definitions for interactive web applications.

- [X] T001 [P] Define core TypeScript types for forms, wizards, search, and portal blueprints in packages/content-model/src/interactive/types.ts
- [X] T002 [P] Export interactive types from packages/content-model/src/index.ts
- [X] T003 Verify build integrity and compile packages/content-model using pnpm build

---

## Phase 2: Foundational (Blocking Prerequisites)

**Purpose**: Core Zod validation schemas and shared utilities required across interactive generators.

- [X] T004 [P] Implement Zod schemas for InteractiveFormSpec and WizardStep in packages/content-model/src/interactive/form-schema.ts
- [X] T005 [P] Implement Zod schemas for SearchFilterSpec and FacetConfig in packages/content-model/src/interactive/search-filter-schema.ts
- [X] T006 [P] Implement Zod schemas for PortalBlueprintSpec, AuthGuard, and PortalViews in packages/content-model/src/interactive/portal-schema.ts
- [X] T007 Integrate interactive schema validators into SiteSpec root validation in packages/content-model/src/schema.ts
- [X] T008 [P] Add unit test suite validating valid and invalid interactive schemas in packages/content-model/test/interactive-schema.test.ts

**Checkpoint**: Foundational schemas & validators active and tested. User story generator development can begin.

---

## Phase 3: User Story 1 - Dynamic Multi-Step Intake & Estimator Wizards (Priority: P1) 🎯 MVP

**Goal**: Enable SiteSpec to compile interactive multi-step forms and estimator wizards with client-side validation, state persistence, accessible ARIA attributes, and webhook submission endpoints.

**Independent Test**: Generate a 3-step wizard, verify step progression blocks on invalid inputs, verify draft persistence in localStorage, and confirm successful submission payload dispatch to `/api/submit-form`.

### Tests for User Story 1
- [X] T009 [P] [US1] Unit test for interactive form generator compiling multi-step wizards in packages/astro-generator/test/interactive-forms.test.ts

### Implementation for User Story 1
- [X] T010 [P] [US1] Create Astro wizard template component with accessible progress indicator, step containers, and validation states in packages/astro-generator/src/templates/components/wizard.astro
- [X] T011 [P] [US1] Implement serverless API route template for secure form submission proxying in packages/astro-generator/src/templates/api/submit-form.ts
- [X] T012 [US1] Implement InteractiveFormGenerator compiling form specs into Astro pages and components in packages/astro-generator/src/generators/interactive-form-generator.ts
- [X] T013 [US1] Wire form generator into main Astro compilation pipeline in packages/astro-generator/src/generator.ts

**Checkpoint**: User Story 1 (Multi-Step Form & Intake Engine) fully functional and testable independently as the Phase 6 MVP.

---

## Phase 4: User Story 2 - Instant Search & Faceted Entity Filtering (Priority: P2)

**Goal**: Enable SiteSpec to compile instant client-side search and multi-facet filtering over hydrated collections (services, case studies, team, resources) with zero-reload updates and WCAG-compliant empty states.

**Independent Test**: Load an entity gallery, enter search keywords, toggle facet filters, verify instant list updates (<100ms), and test clear/reset functionality.

### Tests for User Story 2
- [X] T014 [P] [US2] Unit test for search and faceted filter generator in packages/astro-generator/test/search-filter.test.ts

### Implementation for User Story 2
- [X] T015 [P] [US2] Create reusable client-side search index builder in packages/astro-generator/src/search/search-index-builder.ts
- [X] T016 [P] [US2] Create Astro search and faceted filter component template in packages/astro-generator/src/templates/components/search-filter.astro
- [X] T017 [US2] Implement SearchFilterGenerator compiling search and faceted collection routes in packages/astro-generator/src/generators/search-filter-generator.ts
- [X] T018 [US2] Wire search and faceted filtering into collection pages in packages/astro-generator/src/generator.ts

**Checkpoint**: User Stories 1 and 2 functional and testable independently.

---

## Phase 5: User Story 3 - Client Portal & Protected Dashboard Blueprint (Priority: P3)

**Goal**: Enable SiteSpec to compile authenticated client portal layouts with navigation rails, telemetry/metrics widgets, document download libraries, and route-protection middleware.

**Independent Test**: Navigate to protected `/portal` route, verify unauthenticated redirect to `/login`, verify telemetry cards and document tables render on authenticated layout.

### Tests for User Story 3
- [X] T019 [P] [US3] Unit test for client portal blueprint generator in packages/astro-generator/test/client-portal.test.ts

### Implementation for User Story 3
- [X] T020 [P] [US3] Create Astro portal layout template with navigation rail, metrics summary cards, and document table in packages/astro-generator/src/templates/layouts/portal-layout.astro
- [X] T021 [P] [US3] Create auth barrier middleware template guarding portal routes in packages/astro-generator/src/templates/middleware/auth-guard.ts
- [X] T022 [US3] Implement PortalBlueprintGenerator compiling portal routes and views in packages/astro-generator/src/generators/portal-generator.ts
- [X] T023 [US3] Wire portal blueprint generator into Astro compilation pipeline in packages/astro-generator/src/generator.ts

**Checkpoint**: All three User Stories fully functional and independently verifiable.

---

## Phase 6: Polish & Cross-Cutting Concerns

**Purpose**: Validation, factory archetype verification, and test coverage consolidation.

- [X] T024 [P] Add Phase 6 interactive showcase fixtures (contractor estimator, services instant search, client portal) in packages/content-model/test/fixtures/interactive-app-spec.json
- [X] T025 Execute quickstart validation scenarios and full monorepo test suite via npx vitest run
- [X] T026 Update ROADMAP.md reflecting Phase 6 interactive web application completion status in ROADMAP.md
