# Feature Specification: Generated Website Visual Polish & Design System Fidelity

**Feature Branch**: `043-generated-site-visual-polish`  
**Created**: 2026-12-10  
**Status**: Active  
**Input**: Sequence item 2 of 5 — Audit and elevate the generated Astro website output so completing the 7-stage workflow produces a genuinely tailored, premium website that faithfully applies every `designSystem` token, renders every canonical section type cleanly, resolves all CTA `targetPageId` links, and eliminates hardcoded placeholder chrome and wireframe artifacts.

## User Scenarios & Testing

### User Story 1 - Faithful Design System Token & WebFont Application (Priority: P1)

When a user customizes brand colors, fonts, visual density (`spacious`/`balanced`/`compact`), surface style (`flat`/`subtle-elevation`/`bordered`/`glass`), corner style (`sharp`/`rounded`/`pill`), and spacing in Stage 4 (**Design**), the generated Astro site emits matching CSS custom properties (including `--color-bg-*` aliases for `backgroundPrimary`/`backgroundSecondary`/`backgroundMuted`/`backgroundInverse`, `--space-section-y`, `--container-max-width`, typography scale, and brand-derived atmosphere via `color-mix`) and loads declared `webFont` families in `BaseHead.astro`.

### User Story 2 - Authentic Brand Header, Footer & Responsive Navigation (Priority: P1)

The generated Astro header displays the site's actual `brandName` (never hardcoded `"SiteSpec"`), preserves `primaryButton` nav emphasis using `var(--color-text-on-brand)`, provides a clean accessible mobile menu and skip-to-content link, and renders a real `©` copyright symbol (not escaped `&copy;`) plus brand tagline in the footer.

### User Story 3 - Complete Canonical Section Rendering & CTA Route Resolution (Priority: P1)

Every canonical section authored in Studio (`hero-banner`, `page-header`, `feature-grid`, `split-content`, `stats-band`, `process-steps`, `trust-badges`, `faq-accordion`, `pricing-table`, `comparison-matrix`, `rich-text-block`, `cta-banner`, `form-section`) renders cleanly without blank fallbacks, fake macOS wireframe mockups, hardcoded contractor copy, or fictional partner logos—and every CTA `targetPageId` resolves deterministically to its target page's canonical URL.

## Requirements

- **FR-001**: `resolveTokensToCss` MUST emit canonical + `--color-bg-*` aliases, `spacing.tokens`, `layout.maxContainerWidth`, `typography.scale`, brand density/surface/corner derived tokens, and brand-derived `color-mix` atmospheric accents (zero hardcoded purple accents).
- **FR-002**: `generateAstroSite` MUST emit a Google Fonts `<link>` in `BaseHead.astro` for declared `webFont` families.
- **FR-003**: `resolveNavigation` and `Header.astro` / `Footer.astro` MUST emit the real site `brandName`, `tagline`, `emphasis === 'primaryButton'` flag, real `©` copyright text, skip-to-content link, and responsive mobile nav.
- **FR-004**: `renderAstroPage` MUST resolve `targetPageId` references inside section `props` to real canonical URLs (`targetUrl` / `url`) using the site's resolved routes.
- **FR-005**: `BlockDispatcher.astro` MUST map `page-header` and `trust-badges` cleanly so zero canonical sections render blank.
- **FR-006**: Core registry templates (`Hero.astro`, `RichText.astro`, `CTA.astro`, `FeatureGrid.astro`, `SplitContent.astro`, `FAQ.astro`, `Stats.astro`, `LogoTicker.astro`, `PricingTable.astro`, `ProcessSteps.astro`, `ComparisonMatrix.astro`) MUST support canonical `headline`/`subheadline`/`supportingCopy`/`body`/`badgeItems` props, honor `--card-*` / `--btn-radius` / `--color-text-on-brand`, and remove fake wireframe skeletons, hardcoded contractor badges, and fictional partner logos.
