# Tasks - Feature 031: Responsive CMS Media Pipeline & SVG Icon System

## Phase 1: Core Media & Icon Component Templates
- [x] Task 1.1: Create `CMSImage.astro` template in `packages/astro-generator/src/interactive/templates/cms-image.ts` with Payload media normalization, aspect-ratio handling, and lazy-loading.
- [x] Task 1.2: Create `Icon.astro` template in `packages/astro-generator/src/interactive/templates/icon.ts` with 40+ curated SVG vector paths.

## Phase 2: Registry Component Integration
- [x] Task 2.1: Upgrade `FeatureGrid.astro` to dynamically resolve vector icons via `<Icon />`.
- [x] Task 2.2: Upgrade `PricingTable.astro` to render `<Icon name="check" />` in place of raw text tick characters.
- [x] Task 2.3: Upgrade `Hero.astro` and `MediaGallery.astro` to integrate `<CMSImage />`.

## Phase 3: Generator Engine Registration & Workspace Sync
- [x] Task 3.1: Register `CMSImage.astro` and `Icon.astro` in `packages/astro-generator/src/generator.ts`.
- [x] Task 3.2: Recompile TypeScript and sync generated components to `my-headless-corp/apps/web`.

## Phase 4: Unit Testing & Monorepo Validation
- [x] Task 4.1: Write unit tests in `packages/astro-generator/tests/media-icon.test.ts`.
- [x] Task 4.2: Execute `vitest` across all monorepo packages.
