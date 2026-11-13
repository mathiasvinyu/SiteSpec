# Data Model & Contracts: Headless Payload CMS Integration

**Feature**: `016-headless-payload-cms-integration`  
**Date**: 2026-11-13

---

## 1. Generator Options Extension

```typescript
// Extended GenerateOptions in packages/astro-generator/src/types.ts
export interface GenerateOptions {
  outDir: string;
  projectName?: string;
  mode?: 'clean' | 'sync';
  debug?: boolean;
  cms?: 'payload' | 'none'; // NEW: Headless CMS client generator flag
}
```

---

## 2. Emitted Client Contract (`src/lib/payload-client.ts`)

```typescript
export interface PayloadFindResponse<T = any> {
  docs: T[];
  totalDocs: number;
  limit: number;
  totalPages: number;
  page: number;
  hasPrevPage: boolean;
  hasNextPage: boolean;
}

export interface PayloadQueryParams {
  depth?: number;
  limit?: number;
  page?: number;
  sort?: string;
  draft?: boolean;
  where?: Record<string, any>;
}
```

---

## 3. Dynamic Page Path Contract (`src/pages/[collection]/[slug].astro`)

```typescript
export async function getStaticPaths() {
  const { payloadClient } = await import('../../lib/payload-client');
  const fallbackRecords = [...]; // Local mock-content.json entries

  try {
    const liveItems = await payloadClient.find('{collectionSlug}');
    if (liveItems && liveItems.length > 0) {
      return liveItems.map(item => ({
        params: { slug: item.slug },
        props: { item, title: item.title, id: item.id }
      }));
    }
  } catch (err) {
    console.warn('[SiteSpec] Payload CMS fetch failed, using local mock content:', err);
  }

  return fallbackRecords;
}
```

