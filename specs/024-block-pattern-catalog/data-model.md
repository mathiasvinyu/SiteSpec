# Data Model: Block Pattern Catalog & Taxonomy

**Branch**: `feature/024-block-pattern-catalog` | **Date**: 2026-11-15

---

## 1. Core Data Entities

### 1.1 Block Category Taxonomy
```typescript
export type BlockCategory =
  | 'hero'
  | 'features'
  | 'social-proof'
  | 'pricing'
  | 'testimonials'
  | 'team'
  | 'faq'
  | 'process'
  | 'cta'
  | 'rich-text';
```

### 1.2 Variant Option
```typescript
export interface BlockVariantOption {
  value: string;
  label: string;
  description?: string;
  isDefault?: boolean;
}
```

### 1.3 Catalog Block Definition
```typescript
import type { BlockDefinition, SiteSpecBlock } from '@sitespec/adapter-framework';

export interface CatalogBlockDefinition extends BlockDefinition {
  category: BlockCategory;
  variants: BlockVariantOption[];
  tags: string[];
  sampleData: Record<string, Partial<SiteSpecBlock>>; // variant -> sample data
}
```

### 1.4 Catalog Registry Query API
```typescript
export interface BlockCatalogAPI {
  getAllBlocks(): CatalogBlockDefinition[];
  getBlock(slug: string): CatalogBlockDefinition | undefined;
  getBlocksByCategory(category: BlockCategory): CatalogBlockDefinition[];
  getSampleData(slug: string, variant?: string): SiteSpecBlock | undefined;
}
```
