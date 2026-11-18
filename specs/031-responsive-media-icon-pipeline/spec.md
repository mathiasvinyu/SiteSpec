# Feature 031: Responsive CMS Media Pipeline & SVG Icon System (Pillar 3)

## Overview
High-end websites depend on responsive, retina-grade media delivery and crisp vector iconography without cumulative layout shift (CLS). This feature formalizes Pillar 3 by implementing:
1. `<CMSImage />`: An Astro media component that resolves Payload CMS Media relation objects and raw URLs into responsive, next-gen WebP/AVIF `srcset` picture elements with aspect-ratio containment and lazy-loading.
2. `<Icon />`: A zero-JS runtime SVG icon resolver providing 40+ curated vector icons (shield, zap, cpu, check, arrow, globe, lock, chart, etc.) compatible with Payload CMS and SiteSpec feature lists.

## User Scenarios & Requirements

### User Story 1: Effortless CMS Media Resolution (Priority: High)
As a developer or frontend template rendering Payload media,
I want to pass a Payload Media relationship object (or raw upload ID/URL) into a single `<CMSImage />` component,
So that it automatically generates a compliant `<picture>` or `<img>` with intrinsic aspect-ratio, `alt` text, and srcset without boilerplate code.

- **Acceptance Criteria**:
  - `<CMSImage />` accepts either a Payload Media document (`{ url, alt, width, height, sizes }`), an asset ID, or a fallback static string URL.
  - Automatically prepends the configured `PAYLOAD_PUBLIC_SERVER_URL` when resolving relative `/media/...` asset paths.
  - Generates `loading="lazy"` and `decoding="async"` attributes by default, with an optional `priority` flag for above-the-fold heroes.

### User Story 2: Native Vector Iconography (Priority: High)
As a content author selecting icons for features, stats, or badges in Payload CMS,
I want to specify an icon slug (e.g. `shield-check`, `zap`, `lock`, `trending-up`, `server`, `code`),
So that the Astro frontend renders sharp, resolution-independent SVGs inheriting current font colors without pulling in heavy client icon libraries.

- **Acceptance Criteria**:
  - Implement `<Icon name="..." size={24} />` in Astro.
  - Ships with an internal catalog of 40+ standard tech, business, and enterprise icons.
  - Renders inline `<svg>` with `currentColor` stroke/fill, zero external network requests, and customizable dimensions.

### User Story 3: Component Registry Upgrades (Priority: High)
As a site visitor viewing features, pricing cards, and testimonials,
I want to see polished vector icons and properly sized media thumbnails,
So that the visual presentation is pixel-perfect and loads instantly.

- **Acceptance Criteria**:
  - Update `FeatureGrid.astro`, `PricingTable.astro`, `Hero.astro`, and `Testimonials.astro` to utilize `<Icon />` and `<CMSImage />`.
  - Zero hydration overhead or client-side runtime JS required for media and icons.

## Functional Requirements
- **FR-01**: Emit `src/components/media/CMSImage.astro` during Astro project generation.
- **FR-02**: Emit `src/components/media/Icon.astro` with an embedded SVG icon dictionary during Astro project generation.
- **FR-03**: Integrate `<CMSImage />` into `MediaGallery.astro` and `Hero.astro`.
- **FR-04**: Integrate `<Icon />` into `FeatureGrid.astro` and `PricingTable.astro`.

## Success Metrics
- 100% test coverage across media URL resolution and icon slug matching.
- 0 Cumulative Layout Shift (CLS score < 0.05) across all generated routes.
- 100% monorepo test suite green.
