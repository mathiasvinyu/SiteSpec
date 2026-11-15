# Phase 0 Research: Studio Visual Builder Integration & Block Architecture

**Branch**: `feature/023-studio-cms-sync` | **Date**: 2026-11-15

---

## 1. Objectives & Key Decisions

### Decision 1: Canonical Block Schema Model
- In headless CMS workflows, page layouts can either be rigid (fixed fields per page) or dynamic (an ordered list of section blocks, e.g. `HeroBlock`, `FeaturesBlock`, `TestimonialBlock`, `CtaBlock`, `RichTextBlock`).
- In Payload CMS 3.x, this is modeled via the `blocks` field type:
  ```typescript
  {
    name: 'layout',
    type: 'blocks',
    blocks: [HeroBlock, FeaturesBlock, TestimonialBlock, CtaBlock, RichTextBlock]
  }
  ```
- In Sanity Studio v3, this is modeled via an array of typed objects:
  ```typescript
  {
    name: 'layout',
    type: 'array',
    of: [{ type: 'heroBlock' }, { type: 'featuresBlock' }, ...]
  }
  ```
- SiteSpec defines a canonical `BlockDefinition` contract in `@sitespec/adapter-framework` that compiles to both Payload block configs and Sanity block schemas.

### Decision 2: Astro Dynamic Dispatcher (`BlockRenderer.astro`)
- Astro supports dynamic component mapping via an object registry or switch dispatcher:
  ```astro
  ---
  import Hero from './Hero.astro';
  import Features from './Features.astro';
  import Testimonials from './Testimonials.astro';
  import CTA from './CTA.astro';
  import RichText from './RichText.astro';

  const BLOCK_MAP: Record<string, any> = {
    hero: Hero,
    features: Features,
    testimonials: Testimonials,
    cta: CTA,
    richText: RichText,
  };
  ---
  ```
- When rendering `layout` blocks from the CMS, `<BlockRenderer blocks={page.layout} />` iterates over the array and renders each matching component with its block props and an optional `data-block-id` for visual studio overlay highlighting.

### Decision 3: Studio Overlay Metadata
- To support visual in-context editing in SiteSpec Studio Builder:
  - Each rendered block root element emits `data-sitespec-block={block.blockType || block._type}` and `data-sitespec-id={block.id}`.
  - This allows studio visual inspector frames to send postMessage selections back to the visual canvas.
