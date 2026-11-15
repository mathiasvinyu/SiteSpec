# Tasks: Visual Variant Engine & Dynamic Multi-Variant Dispatcher

**Input**: Design documents from `/specs/026-visual-variant-engine/`  
**Prerequisites**: plan.md, spec.md, research.md, data-model.md, contracts/variants.ts, quickstart.md  

---

## Phase 1: Registry Component Upgrades (Priority: P1) 🎯 MVP

- [x] T001 [US1] Upgrade `packages/astro-generator/src/registry/templates/Hero.astro` to support `split`, `centered`, and `lead-capture` layouts.
- [x] T002 [US1] Upgrade `packages/astro-generator/src/registry/templates/FeatureGrid.astro` to support `grid`, `bento`, and `list` layouts.
- [x] T003 [US1] Upgrade `packages/astro-generator/src/registry/templates/CTA.astro` to support `banner`, `card`, and `split` layouts.

---

## Phase 2: BlockRenderer Dispatcher Integration (Priority: P1 & P2)

- [x] T004 [US1] Ensure `BlockRenderer.astro` passes the resolved `variant` prop down to instantiated components.

---

## Phase 3: Unit Tests & Monorepo Validation

- [x] T005 Create unit test suite in `packages/astro-generator/tests/visual-variants.test.ts`.
- [x] T006 Run `npx vitest run packages/astro-generator/tests/visual-variants.test.ts`.
- [x] T007 Run full workspace test suite `pnpm test`.
- [ ] T008 Commit changes to `feature/026-visual-variant-engine`.
