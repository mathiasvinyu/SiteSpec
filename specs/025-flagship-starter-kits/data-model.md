# Data Model: Starter Kits & Multi-Page Blueprints

**Branch**: `feature/025-flagship-starter-kits` | **Date**: 2026-11-15

---

## 1. Entities

### 1.1 StarterKitPage
```typescript
import type { SiteSpecBlock } from '@sitespec/adapter-framework';

export interface StarterKitPage {
  title: string;
  slug: string;
  description?: string;
  blocks: SiteSpecBlock[];
}
```

### 1.2 StarterKit
```typescript
export interface StarterKitTokens {
  colors: {
    primary: string;
    secondary?: string;
    background: string;
    text: string;
    accent?: string;
  };
  fonts?: {
    heading: string;
    body: string;
  };
}

export interface StarterKit {
  id: string;
  name: string;
  description: string;
  industry: string;
  tags: string[];
  tokens: StarterKitTokens;
  navigation: {
    header: Array<{ label: string; href: string }>;
    footer: Array<{ label: string; href: string }>;
  };
  pages: StarterKitPage[];
}
```

### 1.3 StarterKitSummary
```typescript
export interface StarterKitSummary {
  id: string;
  name: string;
  description: string;
  industry: string;
  tags: string[];
  pageCount: number;
}
```
