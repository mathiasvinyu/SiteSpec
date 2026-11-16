# Phase 1 Data Model: 028 IA-First Content Hydration & Dynamic Block Binding

## 1. Payload CMS `Pages` Collection Schema

```typescript
export interface PayloadPageDocument {
  id: string;
  title: string;
  slug: string;
  meta?: {
    description?: string;
    ogImage?: string;
  };
  layout: PayloadPageBlock[];
  createdAt: string;
  updatedAt: string;
}

export type PayloadPageBlock =
  | PayloadHeroBlock
  | PayloadStatsBlock
  | PayloadFeaturesBlock
  | PayloadTestimonialsBlock
  | PayloadCtaBlock
  | PayloadMediaGalleryBlock;

export interface PayloadHeroBlock {
  blockType: 'hero';
  overline?: string;
  headline: string;
  subheadline?: string;
  primaryCta?: {
    label: string;
    url?: string;
    targetPageId?: string;
  };
  variant?: string;
}

export interface PayloadFeaturesBlock {
  blockType: 'features';
  overline?: string;
  headline: string;
  subheadline?: string;
  columns?: number;
  items: Array<{
    title: string;
    description: string;
    icon?: string;
  }>;
  variant?: string;
}

export interface PayloadStatsBlock {
  blockType: 'stats';
  overline?: string;
  headline: string;
  items: Array<{
    value: string;
    label: string;
    context?: string;
  }>;
  variant?: string;
}

export interface PayloadCtaBlock {
  blockType: 'cta';
  overline?: string;
  headline: string;
  subheadline?: string;
  primaryCta?: {
    label: string;
    url?: string;
    targetPageId?: string;
  };
  variant?: string;
}
```

---

## 2. Dynamic Astro Page Contract

```typescript
export interface AstroPageProps {
  title: string;
  description: string;
  canonicalUrl: string;
  blocks: PayloadPageBlock[];
  isFallback: boolean;
}
```
