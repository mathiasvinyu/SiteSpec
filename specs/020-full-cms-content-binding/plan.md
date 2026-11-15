# Implementation Plan: Full CMS Content Binding & Dynamic Data Hydration

**Branch**: `feature/020-full-cms-content-binding` | **Date**: 2026-11-15 | **Spec**: [specs/020-full-cms-content-binding/spec.md](file:///Volumes/Sandbox/SiteSpec/specs/020-full-cms-content-binding/spec.md)

---

## 1. Summary

Currently, SiteSpec generates a headless CMS with data collections and an Astro frontend with static markup. To achieve **full CMS control**, the frontend must dynamically fetch live content from the CMS API, with graceful offline fallback to local mock data.

This implementation plan delivers:
1. **CMS Globals Generator in `@sitespec/payload-adapter`**:
   - Scaffolds `SiteSettings.ts` and `Navigation.ts` in `src/globals/`.
   - Registers globals in `payload.config.ts`.
2. **Unified CMS Client in `@sitespec/astro-generator`**:
   - Generates `src/lib/cms-client.ts` in Astro apps with typed query helpers:
     - `getCmsGlobal(slug)`
     - `getCmsCollection(collectionSlug)`
     - `getCmsItem(collectionSlug, itemSlug)`
   - Built-in resilience: queries live CMS REST endpoints (`http://localhost:3000/api/...`) with timeout and falls back to static seed data if the CMS server is offline.
3. **Dynamic Template Hydration & Page Routes in `@sitespec/astro-generator`**:
   - Hydrates `DefaultLayout.astro` (header/footer) from the `Navigation` & `SiteSettings` globals.
   - Hydrates homepage section components (`Hero`, `FeatureGrid`, `Stats`) from CMS collection queries.
   - Emits dynamic collection detail routes (`src/pages/[collection]/[slug].astro`) with `getStaticPaths()`.
4. **RichText AST Renderer**:
   - Converts Payload Lexical/Sanity Portable Text AST blocks into clean semantic HTML.

---

## 2. Technical Context

- **Language/Version**: TypeScript 5.5+, Node.js >= 20.0.0
- **Primary Dependencies**: Astro 4.x / 5.x, Payload CMS 3.x, Zod
- **Target Monorepo Packages**:
  - `@sitespec/adapter-framework` (global mapping definitions)
  - `@sitespec/payload-adapter` (Payload globals generator)
  - `@sitespec/astro-generator` (CMS client, template hydration, dynamic routes)
- **Testing Framework**: Vitest (Unit & Integration tests)
- **Constraints**:
  - Offline first: Frontend build must never fail if CMS is down (must fall back to embedded mock data).
  - No bloated client-side dependencies: Data fetching happens server-side during Astro SSG/SSR.

---

## 3. Constitution Check

| Principle | Check | Status | Notes |
| :--- | :--- | :---: | :--- |
| **I. The Specification Is The Product** | Do globals and content schemas derive from `sitespec.yaml`? | **PASS** | Generated from `spec.site`, `spec.navigation`, and `spec.contentModel`. |
| **III. Single Source of Truth** | Are fields duplicated? | **PASS** | `sitespec.yaml` defines the data model; the CMS manages live instances; Astro consumes via API. |
| **IV & V. Framework & CMS Agnostic** | Is the client coupled solely to Payload? | **PASS** | The `CMSClient` uses a standardized adapter interface; endpoints follow standard REST. |
| **VI. Deterministic Generation** | Are client and routes generated deterministically? | **PASS** | Pure functional code generators. |
| **X. Regenerable Websites** | Can frontend and CMS be rebuilt without data loss? | **PASS** | SQLite/Postgres DB retains user edits while code files regenerate cleanly. |

---

## 4. Phase 0: Research & Key Design Decisions

See [specs/020-full-cms-content-binding/research.md](file:///Volumes/Sandbox/SiteSpec/specs/020-full-cms-content-binding/research.md) for full research findings:
- **Decision 1**: **Hybrid Build-Time Fetch with Fallback**:
  In Astro SSG, `fetch()` runs at build time. We use an asynchronous `createCmsClient({ baseUrl, fallbackData })` that attempts `fetch(url, { signal: AbortSignal.timeout(2000) })` and falls back to local JSON if the CMS is offline.
- **Decision 2**: **Payload Globals Structure**:
  Payload supports `globals: [...]` in `payload.config.ts`. We generate:
  - `src/globals/SiteSettings.ts`: contact email, phone, address, social links.
  - `src/globals/Navigation.ts`: header links array, footer links array, CTA button.
- **Decision 3**: **Dynamic Collection Routes in Astro**:
  Emits `src/pages/[collection]/[slug].astro` using `getStaticPaths()`:
  ```ts
  export async function getStaticPaths() {
    const items = await cmsClient.getCollection('service');
    return items.map(item => ({ params: { slug: item.slug }, props: { item } }));
  }
  ```

---

## 5. Phase 1: Data Model, Contracts & File Structure

### Artifacts Emitted
```text
specs/020-full-cms-content-binding/
├── spec.md               # User requirements & functional criteria
├── plan.md               # Implementation strategy (this document)
├── research.md           # Architectural decisions & Payload API analysis
├── data-model.md         # Schema definitions for Globals & CMS Client
├── quickstart.md         # Developer testing & verification guide
└── contracts/
    └── cms-client.ts     # TypeScript interface for Astro CMS client
```

### Proposed Codebase Changes
1. **`packages/payload-adapter`**:
   - `src/generators/globals.ts`: Emits `SiteSettings.ts` and `Navigation.ts`.
   - `src/generators/config.ts`: Adds `globals: [...]` to `buildConfig`.
   - `src/adapter.ts`: Writes globals during generation.
2. **`packages/astro-generator`**:
   - `src/generators/cms-client.ts`: Emits `src/lib/cms-client.ts`.
   - `src/generators/pages.ts`: Generates dynamic collection routes (`[collection]/[slug].astro`).
   - `src/generators/sections.ts`: Updates sections to consume collection data dynamically.
3. **`my-headless-corp`**:
   - Synchronize live monorepo to demonstrate live CMS editing updating the Astro site.

---

## 6. Execution Gates & Validation
- Unit tests in `packages/payload-adapter/tests/globals.test.ts` verifying Globals code generation.
- Unit tests in `packages/astro-generator/tests/cms-client.test.ts` verifying CMS client generation and offline fallback.
- Full workspace test suite execution (`pnpm test`) passing with 100% green status.
