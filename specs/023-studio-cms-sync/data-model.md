# Data Model: Studio Visual Builder & Block Schema Synchronization

**Branch**: `feature/023-studio-cms-sync` | **Date**: 2026-11-15

---

## 1. Core Data Entities

### 1.1 Block Definition
The canonical definition of a modular visual section block.

```typescript
export interface BlockField {
  name: string;
  type: 'text' | 'textarea' | 'richText' | 'number' | 'boolean' | 'select' | 'upload' | 'array';
  label?: string;
  required?: boolean;
  defaultValue?: any;
  options?: Array<{ label: string; value: string }>;
}

export interface BlockDefinition {
  slug: string; // e.g. 'hero', 'features', 'cta', 'testimonials', 'richText'
  labels: {
    singular: string;
    plural: string;
  };
  fields: BlockField[];
  imageURL?: string;
  imageAltText?: string;
}
```

### 1.2 Instantiated Block Item (CMS Payload Data)
An instantiated block entry residing in a page's `layout` array:

```typescript
export interface SiteSpecBlock {
  id: string;
  blockType: string; // matches BlockDefinition.slug
  blockName?: string;
  [field: string]: any;
}
```

### 1.3 Page With Layout Field
The document structure containing an array of polymorphic blocks:

```typescript
export interface PageWithBlocks {
  id: string;
  title: string;
  slug: string;
  layout: SiteSpecBlock[];
  meta?: {
    title?: string;
    description?: string;
  };
}
```
