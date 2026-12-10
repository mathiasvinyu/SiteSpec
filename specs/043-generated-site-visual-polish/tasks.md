# Tasks: Generated Website Visual Polish & Design System Fidelity

**Feature**: `043-generated-site-visual-polish` | **Plan**: [plan.md](./plan.md)

## Phase 1: Tokens, Fonts & Global Styles
- [x] T001 Upgrade `packages/astro-generator/src/pipeline/02-resolve-tokens.ts` to emit `--color-bg-*` aliases, `spacing.tokens`, `layout.maxContainerWidth`, `typography.scale`, brand density/surface/corner CSS vars, and `color-mix` brand accents (plus webFont URL helper)
- [x] T002 Upgrade `global.css.template` and `BaseHead.astro.template` (wired in `generator.ts`) for crisp typography scale, accessible focus rings, surface/card primitives, and Google Fonts loading

## Phase 2: Brand Header, Footer & Route-Aware Block Dispatching
- [x] T003 Upgrade `04-resolve-nav.ts`, `types.ts`, `Header.astro.template`, `Footer.astro.template`, and layout templates with real `brandName`, `tagline`, `©` copyright, `isPrimaryButton`, skip link, and mobile navigation
- [x] T004 Upgrade `06-resolve-comps.ts` + `generator.ts` to resolve `targetPageId` → `targetUrl` on all section CTAs, and update `block-dispatcher.ts` to dispatch `page-header` and `trust-badges`

## Phase 3: Registry Component Visual Polish
- [x] T005 Polish `Hero.astro`, `RichText.astro`, `CTA.astro`, `FeatureGrid.astro`, `SplitContent.astro` (remove fake macOS wireframe, hardcoded contractor text, broken `headline`/`body` prop gaps, and hardcoded purple/indigo leaks)
- [x] T006 Polish `FAQ.astro`, `Stats.astro`, `LogoTicker.astro`, `PricingTable.astro`, `ProcessSteps.astro`, `ComparisonMatrix.astro` (canonical prop aliases, `badgeItems` trust badges without fictional partner names, `--card-*` & `--color-text-on-brand` tokens)

## Phase 4: Verification
- [x] T007 Add `packages/astro-generator/tests/visual-polish.test.ts` testing generated tokens, fonts, brand chrome, CTA route resolution, and canonical component fidelity
- [x] T008 Run `pnpm typecheck`, `pnpm build`, `pnpm --dir packages/create-sitespec build`, `pnpm validate:example`, `pnpm test`, and `pnpm test:browser`
