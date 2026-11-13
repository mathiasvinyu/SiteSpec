# Research: Headless Payload CMS Client & Dynamic Data Ingestion

**Feature**: `016-headless-payload-cms-integration`  
**Date**: 2026-11-13  
**Status**: Completed

---

## 1. Architectural Objectives & Integration Scope

The objective of Step 1 is to bridge `@sitespec/astro-generator` with **Payload CMS 3.0** via a deterministic data client (`src/lib/payload-client.ts`) and dynamic routing ingestion.

### Key Questions Investigated:
1. **How does Payload CMS 3.0 expose data over REST?**
   - Standard endpoint format: `GET /api/{collection-slug}`.
   - Filtering: `?where[slug][equals]={slug}`.
   - Depth control: `?depth=1` (or `?depth=2` for nested relational objects).
   - Pagination: `?limit=100&page=1` (returns `docs: []`, `totalDocs`, `totalPages`, `hasNextPage`).
   - Drafts / Previews: When enabled on a collection, appending `?draft=true` retrieves draft content (requires authorization token / API key).

2. **How should Astro handle offline builds and local SSG when Payload is not running?**
   - In accordance with **Constitution Principle VI (Deterministic Generation)**, an Astro static build must **never crash** if an external headless CMS is offline or unconfigured.
   - The query client must implement a timeout-guarded fetch:
     - Check for `PAYLOAD_PUBLIC_SERVER_URL`. If unset, immediately fall back to local `mock-content.json`.
     - If set, attempt `fetch()` with an `AbortSignal.timeout(3000)`.
     - If the fetch throws a network error, HTTP error, or timeout, log a clear diagnostic warning and return the seed records from `mock-content.json`.

3. **Where does code generation live?**
   - Client template emission lives in `packages/astro-generator/src/pipeline/07-payload-client.ts` (or integrated into generator file manifest).
   - Dynamic route updates live in `packages/astro-generator/src/pipeline/06-resolve-comps.ts`, updating `renderAstroPage()` to emit async static path resolvers that query `payloadClient.find(collectionSlug)`.

---

## 2. Payload Client Design Specification

```typescript
export interface PayloadClientConfig {
  serverURL: string;
  apiKey?: string;
  timeoutMs?: number;
}

export class PayloadClient {
  private serverURL: string;
  private apiKey?: string;
  private timeoutMs: number;

  constructor(config?: Partial<PayloadClientConfig>);
  find<T>(collection: string, query?: Record<string, any>): Promise<T[]>;
  findBySlug<T>(collection: string, slug: string): Promise<T | null>;
  getGlobal<T>(slug: string): Promise<T | null>;
}
```

---

## 3. Decision Log

- **Decision 1: Use native `fetch` with `AbortSignal`**: No external client dependencies (e.g., `axios`, `@payloadcms/sdk`) are injected into the generated Astro project. Standard fetch keeps the generated Astro site lightweight and portable.
- **Decision 2: Strict Fallback Integrity**: `mock-content.json` remains the local source of truth for seed data. Live CMS queries are an additive, graceful layer.

