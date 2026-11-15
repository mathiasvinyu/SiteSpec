# Phase 0 Research: Flagship Starter Kit Architecture

**Branch**: `feature/025-flagship-starter-kits` | **Date**: 2026-11-15

---

## 1. Key Design Decisions

### Decision 1: Structure of a Starter Kit
A `StarterKit` must be a self-contained blueprint representing a production-ready website specification:
```typescript
export interface StarterKitPage {
  title: string;
  slug: string;
  description?: string;
  blocks: SiteSpecBlock[];
}

export interface StarterKit {
  id: string; // e.g. 'b2b-saas', 'professional-services'
  name: string;
  description: string;
  industry: string;
  tags: string[];
  tokens: {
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
  };
  navigation: {
    header: Array<{ label: string; href: string }>;
    footer: Array<{ label: string; href: string }>;
  };
  pages: StarterKitPage[];
}
```

### Decision 2: Kit Archetypes
1. **`b2b-saas`**:
   - Modern indigo/violet palette (`primary`: `#4f46e5`, `background`: `#ffffff`, `accent`: `#06b6d4`).
   - Clean sans-serif typography (`Inter`, `Plus Jakarta Sans`).
   - Pages: Home (`/`), Features (`/features`), Pricing (`/pricing`), About (`/about`).
2. **`professional-services`**:
   - Authoritative navy/slate palette (`primary`: `#0f172a`, `secondary`: `#334155`, `accent`: `#d97706`).
   - Classic editorial typography (`Merriweather` or `Playfair Display` for headings, `Inter` for body).
   - Pages: Home (`/`), Services (`/services`), Process (`/process`), Contact (`/contact`).
