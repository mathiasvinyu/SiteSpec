# Phase 0 Research: Block Pattern Catalog Architecture

**Branch**: `feature/024-block-pattern-catalog` | **Date**: 2026-11-15

---

## 1. Catalog Architecture Decisions

### Decision 1: Dedicated Package `@sitespec/pattern-library`
- Placing pattern definitions directly into `@sitespec/adapter-framework` or `@sitespec/astro-generator` creates circular dependencies or coupling.
- Creating an independent package `packages/pattern-library` keeps the schema and sample data pure and framework-agnostic.
- `@sitespec/pattern-library` depends only on `@sitespec/adapter-framework` (for block contract interfaces) and can be imported by Astro, Next.js, Payload, Sanity, and Studio visual inspectors.

### Decision 2: Variant Specification Model
A block definition in the catalog should specify:
```typescript
export interface BlockVariantOption {
  value: string;
  label: string;
  description?: string;
  isDefault?: boolean;
}

export interface CatalogBlockDefinition extends BlockDefinition {
  category: BlockCategory;
  variants: BlockVariantOption[];
  tags: string[];
  sampleData: Record<string, any>; // keyed by variant or default
}
```

### Decision 3: Taxonomy & Categories
The 10 foundational categories to launch with:
1. `hero` (split, centered, lead-capture, minimal)
2. `features` (3-column, bento-grid, cards, list)
3. `social-proof` (logo-ticker, stat-counters, badges)
4. `pricing` (cards-toggle, matrix, minimal-tier)
5. `testimonials` (cards-grid, slider, single-quote)
6. `team` (grid, circular-avatars, bio-cards)
7. `faq` (accordion, two-column)
8. `process` (numbered-steps, timeline)
9. `cta` (fullwidth-banner, centered-card, split-button)
10. `rich-text` (article-prose, split-story)
