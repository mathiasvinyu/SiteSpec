# Implementation Plan - Feature 029: High-End Visual Registry & Motion System

## Architecture Overview
Feature 029 augments the SiteSpec design token engine and the Astro generation pipeline with modern motion primitives, atmospheric surfaces (glassmorphism, radial ambient lighting, glow borders), and upgraded visual polish across all 15 registry components.

## Technical Components

### 1. Motion & Atmospheric Design Tokens
- Extend `packages/spec-schema/src/design-tokens.ts`:
  - `motion`: `durationFast`, `durationNormal`, `durationSlow`, `easingDefault`, `easingEmphasized`.
  - `surfaces`: `glassBackground`, `glassBorder`, `ambientGlow`, `cardHoverTranslate`.
- Extend `packages/astro-generator/src/pipeline/02-resolve-tokens.ts`:
  - Emit CSS custom properties for `--motion-duration-*`, `--motion-ease-*`, `--surface-glass`, `--border-glow`, and Dark/Light mode theme overrides (`[data-theme="dark"]`).

### 2. Global Styles & Theme Switcher
- Update `packages/astro-generator/src/interactive/templates/` & global CSS generator:
  - Add `@keyframes fadeIn`, `@keyframes slideUp`, `@keyframes pulseGlow`, `@keyframes floatSlow`.
  - Add utility classes: `.animate-fade-in`, `.animate-slide-up`, `.glass-panel`, `.glow-border`.
  - Add a lightweight `ThemeToggle.astro` widget in the navigation bar.

### 3. Polish All 15 Registry Components
- Update registry templates in `packages/astro-generator/src/registry/templates/`:
  - `Hero.astro`: Atmospheric ambient radial gradient backdrop, responsive `clamp()` headline scale, floating badge micro-animations, secondary CTA styling.
  - `FeatureGrid.astro`: Bento-grid layout options, hover elevation, glowing border highlights on hover.
  - `PricingTable.astro`: Most Popular badge with subtle glow, high-contrast card borders, checkmark icon accents.
  - `Stats.astro`, `Testimonials.astro`, `FAQ.astro`, `CTA.astro`, `ComparisonMatrix.astro`, `ProcessSteps.astro`, `LogoTicker.astro`, `TeamGrid.astro`, `ContactForm.astro`, `SplitContent.astro`, `MediaGallery.astro`, `RichText.astro`.

### 4. Verification & Testing
- Unit tests in `packages/astro-generator/tests/visual-variants.test.ts` and `design-tokens.test.ts`.
- Build verification on `my-headless-corp/apps/web` with Astro dev/build.
