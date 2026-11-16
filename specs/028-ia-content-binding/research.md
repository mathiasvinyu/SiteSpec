# Phase 0 Research: 028 IA-First Content Hydration & Dynamic Block Binding

## 1. Information Architecture & Payload Block Schema Mapping

### Objective
Ensure that every block pattern generated in `sitespec.yaml` (Hero, Stats, FeatureGrid, Testimonials, CTA, MediaGallery) maps 1:1 to a valid Payload CMS v3 Block definition in `apps/cms`.

### Technical Findings & Decisions
- **Polymorphic Block Array in Payload CMS**:
  - In Payload CMS v3, a collection field of type `blocks` accepts an array of `Block` definitions:
    ```typescript
    {
      name: 'layout',
      type: 'blocks',
      blocks: [HeroBlock, StatsBlock, FeaturesBlock, TestimonialsBlock, CtaBlock, MediaGalleryBlock]
    }
    ```
- **Slug Normalization**:
  - SiteSpec uses kebab-case pattern identifiers (`hero`, `feature-grid`, `stats`, `cta`, `testimonials`, `media-gallery`).
  - Payload block slugs MUST match these identifiers or use a consistent camelCase mapping (`featureGrid`, `mediaGallery`) so that Astro's dispatcher can match `blockType` or `blockSlug` directly without transformation overhead.

---

## 2. Seed Script Generation (`src/seed.ts`)

### Objective
Seed the SQLite database with full page documents matching `sitespec.yaml` routes upon first start.

### Technical Findings & Decisions
- **Extracting Page Blueprints from SiteSpec**:
  - Each page in `spec.pages` has an ID, URL path/slug (e.g. `/`, `/about`), title, meta description, and `blocks` (or section definitions).
  - The Payload adapter's `seed.ts` generator will serialize these into `SEED_DATA.pages`:
    ```typescript
    {
      title: page.title,
      slug: page.path === '/' ? 'home' : page.path.replace(/^\//, ''),
      layout: page.sections.map(sec => ({
        blockType: normalizeBlockSlug(sec.type),
        ...sec.props
      }))
    }
    ```
- **Local API Execution**:
  - In `seedDatabase(payload)`, check `await payload.find({ collection: 'pages', limit: 1 })`.
  - If 0 documents exist, iterate through `SEED_DATA.pages` and call `await payload.create({ collection: 'pages', data: pageData })`.

---

## 3. Astro Dynamic Block Dispatcher & Offline Resilience

### Objective
Provide clean, dynamic rendering in Astro from the CMS REST API with zero-downtime offline fallback.

### Technical Findings & Decisions
- **`BlockDispatcher.astro`**:
  - Takes `blocks: any[]` as a prop.
  - Maps each block's `blockType` (`hero`, `features`, `stats`, `cta`, `testimonials`) to the corresponding component from `../components/registry/*.astro`.
- **Fetch Strategy in Astro Pages**:
  - Astro server frontmatter performs a fetch to `http://localhost:3000/api/pages?where[slug][equals]=${slug}` with `AbortController` timeout (1500ms).
  - If fetch succeeds and returns `docs[0].layout`, Astro uses the CMS layout blocks.
  - If fetch fails (CMS offline, connection refused, timeout), Astro catches the error, outputs `console.warn('[Astro] CMS unavailable, using static fallback for /' + slug)`, and renders the static blocks compiled from `sitespec.yaml`.
