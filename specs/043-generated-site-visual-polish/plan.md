# Implementation Plan: Generated Website Visual Polish & Design System Fidelity

**Branch**: `043-generated-site-visual-polish` | **Date**: 2026-12-10 | **Spec**: [spec.md](./spec.md)

## Constitution Check (`v1.1.0`)

- **Principle IV & VI (Framework-Agnostic Spec & Deterministic Generation)**: PASS — All visual choices derive purely and deterministically from canonical `designSystem`, `navigation`, `site`, and `pages` fields in `sitespec.yaml`.
- **Principle XV (Explicit Specifications Over Implicit Behaviour)**: PASS — Fixes silent token drops (`backgroundPrimary` → `--color-bg-primary`, `spacing.tokens`, `visualDensity`, `surfaceStyle`, `cornerStyle`) and resolves explicit `targetPageId` links instead of falling back to `/contact`.
- **Principle XVII (Zero Hardcoded Domain Copy)**: PASS — Eliminates leftover contractor copy (`Licensed & Insured`, `Same-Day Response`), hardcoded `"SiteSpec"` header brand, and fictional partner names (`Apex Dynamics`, `Veridian Capital`) from registry templates.

## Implementation Slices

1. **Design Tokens & Global Styles (`02-resolve-tokens.ts`, `global.css.template`, `BaseHead.astro.template`, `generator.ts`)**:
   - Full token emission + `--color-bg-*` aliases + density/surface/corner derived variables + `color-mix` brand accents + Google Fonts stylesheet helper.
2. **Navigation, Header, Footer & Layouts (`04-resolve-nav.ts`, `types.ts`, `Header.astro.template`, `Footer.astro.template`, layouts)**:
   - Real `brandName`, `tagline`, `©` copyright, `isPrimaryButton`, skip link, and responsive mobile nav.
3. **CTA Route Resolution & Dispatcher (`06-resolve-comps.ts`, `generator.ts`, `block-dispatcher.ts`)**:
   - Recursive `targetPageId` → `targetUrl` resolution on page sections; map `page-header` and `trust-badges`.
4. **Registry Component Polish (`packages/astro-generator/src/registry/templates/*.astro`)**:
   - Polish `Hero`, `RichText`, `CTA`, `FeatureGrid`, `SplitContent`, `FAQ`, `Stats`, `LogoTicker`, `PricingTable`, `ProcessSteps`, `ComparisonMatrix`.
5. **Tests & Full Quality Gates**:
   - Add `packages/astro-generator/tests/visual-polish.test.ts` verifying tokens, webFont links, real brand header, `©` footer, `targetPageId` resolution, `page-header` / `trust-badges` / `rich-text-block` rendering, and zero contractor/wireframe relics.
   - Rebuild `dist/` (which copies updated Astro templates into `dist/cli/templates/` and `dist/cli/registry/templates/`) and `packages/create-sitespec`, then run full `typecheck`, `test`, `test:browser`.
