# Tasks: Studio Visual Builder Integration & Two-Way CMS Schema Sync

**Input**: Design documents from `/specs/023-studio-cms-sync/`  
**Prerequisites**: plan.md, spec.md, research.md, data-model.md, contracts/blocks.ts, quickstart.md  
**Status**: Ready for Implementation  

---

## Format: `[ID] [P?] [Story] Description`

- **[P]**: Can run in parallel (different files, no dependencies)
- **[Story]**: Which user story this task belongs to (e.g. US1, US2)

---

## Phase 1: Setup & Foundational (Shared Contracts)

**Purpose**: Establish canonical Block contracts and helper types across the monorepo.

- [x] T001 [P] Create block interfaces in `packages/adapter-framework/src/blocks/types.ts` (`BlockField`, `BlockDefinition`, `SiteSpecBlock`, `BlockRendererOptions`).
- [x] T002 Re-export block contracts from `packages/adapter-framework/src/index.ts`.

---

## Phase 2: User Story 1 - Dynamic Block Layout & Astro BlockRenderer (Priority: P1) 🎯 MVP

**Goal**: Provide an Astro dynamic dispatcher component (`BlockRenderer.astro`) that iterates through CMS layout blocks (Hero, Features, Testimonials, CTA, RichText) and renders matching components with studio overlay data attributes.

**Independent Test**: Pass block array with mock blocks to `BlockRenderer.astro`, verify correct components and attributes (`data-sitespec-block`, `data-sitespec-id`) are rendered.

### Tests for User Story 1
- [x] T003 [P] [US1] Create block renderer tests in `packages/astro-generator/tests/block-renderer.test.ts`.

### Implementation for User Story 1
- [x] T004 [US1] Implement `packages/astro-generator/src/registry/templates/BlockRenderer.astro` supporting polymorphic CMS blocks, fallback boundary for unknown blocks, and visual overlay attributes.
- [x] T005 [P] [US1] Export `BlockRenderer` and helper mappings from `packages/astro-generator/src/index.ts`.

---

## Phase 3: User Story 2 - Blueprint-to-CMS Block Schema Generation (Priority: P2)

**Goal**: Allow CMS adapters (specifically `@sitespec/payload-adapter`) to generate modular block configurations for collections with dynamic layouts.

**Independent Test**: Generate a collection with layout blocks; verify emitted Payload collection config has a `blocks` field with matching block slugs.

### Tests for User Story 2
- [x] T006 [P] [US2] Create block generator test in `packages/payload-adapter/tests/blocks.test.ts`.

### Implementation for User Story 2
- [x] T007 [US2] Implement `packages/payload-adapter/src/generators/blocks.ts` generating Payload 3.x Block configurations (`HeroBlock`, `FeaturesBlock`, `CtaBlock`, `TestimonialsBlock`, `RichTextBlock`).
- [x] T008 [US2] Wire layout block definitions into collection generators in `packages/payload-adapter/src/generators/collections.ts`.

---

## Phase 4: Polish & Monorepo Verification

**Purpose**: Cross-cutting verification and complete test suite validation.

- [x] T009 Run `npx vitest run packages/astro-generator/tests/block-renderer.test.ts` and `packages/payload-adapter/tests/blocks.test.ts`.
- [x] T010 Run full test suite `pnpm test` (all 150+ test files passing).
- [ ] T011 Commit implementation to `feature/023-studio-cms-sync`.
