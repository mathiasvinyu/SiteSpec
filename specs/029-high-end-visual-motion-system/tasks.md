# Tasks - Feature 029: High-End Visual Registry & Motion System

## Phase 1: Token Engine & CSS Motion Primitives
- [x] Task 1.1: Extend design token schema in `packages/spec-schema` with motion and surface definitions.
- [x] Task 1.2: Update token compilation in `packages/astro-generator/src/pipeline/02-resolve-tokens.ts` to output `--motion-*`, `--surface-glass`, `--border-glow`, and dark mode token mappings.
- [x] Task 1.3: Add keyframes and utility classes (`.glass-panel`, `.glow-card`, `.animate-fade-up`) to global styles generator.

## Phase 2: Registry Component Elevation
- [x] Task 2.1: Upgrade `Hero.astro` with atmospheric background gradients, fluid typography, and badge animations.
- [x] Task 2.2: Upgrade `FeatureGrid.astro` and `ComparisonMatrix.astro` with bento styling, glass cards, and hover physics.
- [x] Task 2.3: Upgrade `PricingTable.astro`, `Testimonials.astro`, and `Stats.astro` with glowing badges, refined typography, and subtle shadows.
- [x] Task 2.4: Upgrade remaining registry components (`FAQ.astro`, `LogoTicker.astro`, `ProcessSteps.astro`, `TeamGrid.astro`, `ContactForm.astro`, `SplitContent.astro`, `MediaGallery.astro`, `RichText.astro`, `CTA.astro`).

## Phase 3: Layout & Theme Switching
- [x] Task 3.1: Add `ThemeToggle.astro` component and incorporate into `DefaultLayout.astro` and navigation.
- [x] Task 3.2: Rebuild packages and update existing components in `my-headless-corp/apps/web`.

## Phase 4: Test Suite & Quality Verification
- [x] Task 4.1: Run `vitest` across all generator and adapter packages.
- [x] Task 4.2: Build and verify Astro output in `my-headless-corp/apps/web`.
