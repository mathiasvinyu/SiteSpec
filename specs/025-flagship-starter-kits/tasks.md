# Tasks: Flagship Starter Kits & Pre-Assembled Page Blueprints

**Input**: Design documents from `/specs/025-flagship-starter-kits/`  
**Prerequisites**: plan.md, spec.md, research.md, data-model.md, contracts/kits.ts, quickstart.md  

---

## Phase 1: Setup & Contracts

- [x] T001 Add `StarterKit`, `StarterKitPage`, and `StarterKitSummary` types to `packages/pattern-library/src/types.ts`.

---

## Phase 2: User Story 1 - B2B SaaS Starter Kit (Priority: P1) 🎯 MVP

**Goal**: Deliver a complete B2B SaaS website blueprint (`b2b-saas`) with 4 pre-assembled pages, coordinated modern typography, and design tokens.

- [x] T002 [US1] Implement `packages/pattern-library/src/kits/saas.ts` containing Homepage, Features, Pricing, and About pages with modular block layouts.

---

## Phase 3: User Story 2 - Professional Services Starter Kit (Priority: P2)

**Goal**: Deliver an authoritative Professional Services website blueprint (`professional-services`) with 4 practice area, process, and consultation booking pages.

- [x] T003 [US2] Implement `packages/pattern-library/src/kits/professional-services.ts` containing Homepage, Services, Process, and Contact pages with corporate design tokens.

---

## Phase 4: Query Engine & Polish

- [x] T004 Implement `packages/pattern-library/src/kits/index.ts` with `listStarterKits()` and `getStarterKit(id)`.
- [x] T005 Export starter kit APIs from `packages/pattern-library/src/index.ts`.
- [x] T006 Create unit tests in `packages/pattern-library/tests/kits.test.ts`.
- [x] T007 Run `npx vitest run packages/pattern-library/tests/kits.test.ts` and `pnpm test`.
- [ ] T008 Commit changes to `feature/025-flagship-starter-kits`.
