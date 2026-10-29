# Phase 1: Data Model & Schema — Astro Generator v1

This document specifies the internal data structures, mapping models, registry contracts, and token transformation schemas used by **Astro Generator v1**.

---

## 1. Generator Input & Configuration Model

### 1.1 `GenerateOptions`
Options passed to `generateAstroSite(spec, options)`:

```typescript
export interface GenerateOptions {
  /** Target filesystem directory where the Astro project will be emitted */
  outDir: string;

  /** Project name for generated package.json (defaults to spec.site.slug or 'sitespec-astro-site') */
  projectName?: string;

  /** Overwrite policy: 'clean' wipes outDir before emission; 'sync' overwrites generated files and removes orphaned files (default: 'sync') */
  mode?: 'sync' | 'clean';

  /** Include debug comments and unminified formatting */
  debug?: boolean;
}
```

### 1.2 `GenerationResult`
Returned upon completion:

```typescript
export interface GenerationResult {
  success: boolean;
  outDir: string;
  filesWritten: string[];
  filesRemoved: string[];
  routesGenerated: string[];
  diagnostics: GenerationDiagnostic[];
  durationMs: number;
}

export interface GenerationDiagnostic {
  level: 'info' | 'warning' | 'error';
  code: string;
  message: string;
  path?: string;
}
```

---

## 2. Route & Page Resolution Model

### 2.1 `ResolvedRoute`
Maps an abstract SiteSpec page to a concrete Astro file and URL route:

```typescript
export interface ResolvedRoute {
  pageId: string;
  slug: string;
  canonicalPath: string; // e.g. "/", "/about", "/services/consulting"
  filePath: string;      // relative to src/pages: "index.astro", "about.astro", "services/consulting.astro"
  templateId: string;    // e.g. "default", "landing-page"
  layoutFile: string;    // e.g. "../layouts/DefaultLayout.astro"
  seo: ResolvedPageSEO;
  sections: ResolvedSection[];
}

export interface ResolvedPageSEO {
  title: string;
  description: string;
  canonicalUrl?: string;
  robots?: string;
  openGraph?: {
    title: string;
    description: string;
    type?: string;
  };
}
```

---

## 3. Component Registry & Section Resolution Model

### 3.1 `RegistryComponentDefinition`
Defines an approved building block in the component registry:

```typescript
export type CanonicalComponentType =
  | 'hero-banner'
  | 'feature-grid'
  | 'split-content'
  | 'stats-band'
  | 'testimonial-showcase'
  | 'faq-accordion'
  | 'cta-banner'
  | 'form-section'
  | 'rich-text-block';

export interface RegistryComponentDefinition {
  type: CanonicalComponentType;
  componentName: string; // e.g. "Hero", "FeatureGrid"
  templateFile: string;  // e.g. "Hero.astro"
  propSchema: z.ZodTypeAny; // Schema enforcing valid props
  defaultProps?: Record<string, any>;
}
```

### 3.2 `ResolvedSection`
Represents an instantiated component on an Astro page:

```typescript
export interface ResolvedSection {
  id: string;
  componentType: CanonicalComponentType;
  componentName: string; // e.g. "Hero"
  importPath: string;    // e.g. "../components/registry/Hero.astro"
  props: Record<string, any>;
}
```

---

## 4. Navigation Model

### 4.1 `ResolvedNavigation`
Normalized navigation menus ready for header and footer rendering:

```typescript
export interface ResolvedNavigation {
  primaryHeader: ResolvedNavItem[];
  footer: {
    columns: ResolvedNavColumn[];
    legalLinks: ResolvedNavItem[];
    copyrightNotice?: string;
  };
}

export interface ResolvedNavItem {
  id: string;
  label: string;
  url: string; // Resolved canonical URL (or external href)
  isExternal: boolean;
  children?: ResolvedNavItem[];
}

export interface ResolvedNavColumn {
  id: string;
  title: string;
  items: ResolvedNavItem[];
}
```

---

## 5. Design Token Transformation Model

### 5.1 Token-to-CSS Mapping

`designSystem` tokens map to CSS custom properties in `src/styles/tokens.css`:

```css
:root {
  /* Surface Colors */
  --color-bg-primary: #ffffff;
  --color-bg-secondary: #f8fafc;
  --color-bg-muted: #f1f5f9;
  --color-bg-inverse: #0f172a;
  --color-surface-card: #ffffff;

  /* Text Colors */
  --color-text-primary: #0f172a;
  --color-text-secondary: #475569;
  --color-text-muted: #64748b;
  --color-text-inverse: #ffffff;
  --color-text-on-brand: #ffffff;

  /* Brand & Interactive */
  --color-action-primary: #004aad;
  --color-action-primary-hover: #003882;
  --color-action-secondary: #e2e8f0;
  --color-border-subtle: #e2e8f0;
  --color-border-strong: #cbd5e1;

  /* Typography */
  --font-heading: 'Inter', system-ui, -apple-system, sans-serif;
  --font-body: 'Inter', system-ui, -apple-system, sans-serif;
  --text-xs: 0.75rem;
  --text-sm: 0.875rem;
  --text-base: 1rem;
  --text-lg: 1.125rem;
  --text-xl: 1.25rem;
  --text-2xl: 1.5rem;
  --text-3xl: 1.875rem;
  --text-4xl: 2.25rem;
  --text-display: 3rem;

  /* Spacing */
  --space-2xs: 0.25rem;
  --space-xs: 0.5rem;
  --space-sm: 0.75rem;
  --space-md: 1rem;
  --space-lg: 1.5rem;
  --space-xl: 2rem;
  --space-2xl: 3rem;
  --space-3xl: 4rem;
  --space-section-y: 5rem;
  --container-max-width: 1280px;

  /* Effects */
  --radius-sm: 0.25rem;
  --radius-md: 0.5rem;
  --radius-lg: 0.75rem;
  --radius-full: 9999px;
  --shadow-sm: 0 1px 2px 0 rgb(0 0 0 / 0.05);
  --shadow-md: 0 4px 6px -1px rgb(0 0 0 / 0.1);
  --shadow-lg: 0 10px 15px -3px rgb(0 0 0 / 0.1);
}
```

---

## 6. Project Manifest Model (`.sitespec-manifest.json`)

To guarantee idempotency and clean file synchronization:

```typescript
export interface SiteSpecManifest {
  generator: '@sitespec/astro-generator';
  generatorVersion: string;
  specId: string;
  specRevision?: string;
  generatedAt: string;
  files: Record<string, {
    hash: string; // SHA-256 hash of file content
    byteSize: number;
  }>;
}
```

