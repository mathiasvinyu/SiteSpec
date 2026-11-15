# Data Model: Full CMS Content Binding & Dynamic Data Hydration

## 1. CMS Globals Model

### `SiteSettings` Global
- **Slug**: `site-settings`
- **Fields**:
  - `businessName`: string (required)
  - `tagline`: string
  - `contactEmail`: string
  - `phone`: string
  - `address`: string
  - `socialLinks`: array of `{ platform: string, url: string }`

### `Navigation` Global
- **Slug**: `navigation`
- **Fields**:
  - `headerMenu`: array of `{ label: string, href: string, isButton?: boolean }`
  - `footerColumns`: array of:
    - `title`: string
    - `links`: array of `{ label: string, href: string }`
  - `copyrightText`: string

---

## 2. Dynamic Collection Routing Model

Any entity with `routeable: true` or kind `collection` produces:
- Dynamic route template: `src/pages/[collection]/[slug].astro`
- Static path generator: `getStaticPaths()`
- Props contract:
  ```ts
  interface DynamicItemProps<T> {
    item: T;
  }
  ```
