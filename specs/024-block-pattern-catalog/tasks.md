# Tasks: Portable Block Pattern Catalog & Registry Package

**Input**: Design documents from `/specs/024-block-pattern-catalog/`  
**Prerequisites**: plan.md, spec.md, research.md, data-model.md, contracts/catalog.ts, quickstart.md  

---

## Phase 1: Setup & Foundational (Package Initialization)

- [x] T001 Initialize `packages/pattern-library/package.json` and `tsconfig.json`.
- [x] T002 Create catalog types in `packages/pattern-library/src/types.ts` (`BlockCategory`, `BlockVariantOption`, `CatalogBlockDefinition`).

---

## Phase 2: User Story 1 & 2 - Block Definitions & Sample Data (Priority: P1 & P2) 🎯 MVP

**Goal**: Implement definitions and rich sample data for all 10 core categories.

- [x] T003 [P] [US1] Implement `hero` definition and sample data in `packages/pattern-library/src/definitions/hero.ts`.
- [x] T004 [P] [US1] Implement `features` definition and sample data in `packages/pattern-library/src/definitions/features.ts`.
- [x] T005 [P] [US1] Implement `pricing` definition and sample data in `packages/pattern-library/src/definitions/pricing.ts`.
- [x] T006 [P] [US1] Implement `testimonials` definition and sample data in `packages/pattern-library/src/definitions/testimonials.ts`.
- [x] T007 [P] [US1] Implement `cta` definition and sample data in `packages/pattern-library/src/definitions/cta.ts`.
- [x] T008 [P] [US1] Implement `team` definition and sample data in `packages/pattern-library/src/definitions/team.ts`.
- [x] T009 [P] [US1] Implement `faq` definition and sample data in `packages/pattern-library/src/definitions/faq.ts`.
- [x] T010 [P] [US1] Implement `process` definition and sample data in `packages/pattern-library/src/definitions/process.ts`.
- [x] T011 [P] [US1] Implement `social-proof` definition and sample data in `packages/pattern-library/src/definitions/social-proof.ts`.
- [x] T012 [P] [US1] Implement `rich-text` definition and sample data in `packages/pattern-library/src/definitions/rich-text.ts`.

---

## Phase 3: Registry Aggregation & Query Engine (Priority: P1 & P2)

- [x] T013 Implement query functions in `packages/pattern-library/src/catalog.ts` (`getBlockCatalog`, `getBlockDefinition`, `getBlocksByCategory`, `getBlockSampleData`).
- [x] T014 Export public API from `packages/pattern-library/src/index.ts`.
- [x] T015 Create unit test suite in `packages/pattern-library/tests/catalog.test.ts`.

---

## Phase 4: Polish & Monorepo Verification

- [x] T016 Run vitest on `packages/pattern-library/tests/catalog.test.ts`.
- [x] T017 Run full monorepo build and test suite `pnpm test`.
- [ ] T018 Commit implementation to `feature/024-block-pattern-catalog`.
