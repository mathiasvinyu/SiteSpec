# Implementation Plan: 028 IA-First Content Hydration & Dynamic Block Binding

**Branch**: `feature/028-ia-content-binding` | **Date**: 2026-11-16 | **Spec**: [specs/028-ia-content-binding/spec.md](file:///Volumes/Sandbox/SiteSpec/specs/028-ia-content-binding/spec.md)

**Input**: Feature specification from `/specs/028-ia-content-binding/spec.md`

## Summary

This feature resolves the architectural disconnect between frontend Astro layouts and Payload CMS. By implementing an Information Architecture (IA)-first pipeline:
1. SiteSpec generates a polymorphic `Pages` collection in Payload CMS with modular block schemas.
2. The initial database seeder writes full `pages` records matching the exact routes, blocks, copy, and images defined in `sitespec.yaml`.
3. Astro dynamically fetches page layouts from Payload CMS at render time via a universal `<BlockDispatcher />` component, with zero-downtime static fallback if the CMS server is offline.

## Technical Context

**Language/Version**: TypeScript 5.5+ / Node.js 20+

**Primary Dependencies**: Payload CMS 3.x, Next.js 15, Astro 4.x, `@sitespec/astro-generator`, `@sitespec/payload-adapter`

**Storage**: SQLite (`payload.db`) via `@payloadcms/db-sqlite`

**Testing**: Vitest (`vitest run tests/...`)

**Constraints**: Fallback MUST always render static content if the CMS network request fails or times out (1.5s limit).

## Constitution Check

| Principle | Assessment | Status |
| :--- | :--- | :--- |
| **I. The Specification Is The Product** | The IA declared in `sitespec.yaml` is the single source for both the CMS schema and initial seed data. | PASS |
| **V. CMS-Agnostic Design** | The block contract is standardized, allowing other CMS adapters (Sanity, WordPress) to emit equivalent models. | PASS |
| **VI. Deterministic Generation** | Static fallback guarantees identical rendering whether CMS is running or offline. | PASS |
| **X. Regenerable Websites** | Re-generating the project updates both CMS schemas and frontend dispatchers without manual wiring. | PASS |

## Project Structure

### Documentation

```text
specs/028-ia-content-binding/
├── spec.md              # Feature specification
├── plan.md              # This implementation plan
├── research.md          # Technical research on IA block schemas & seeder
├── data-model.md        # Payload collection & block types
└── contracts/
    └── pages-api.md     # REST endpoint contract between Astro & Payload
```

### Source Code Changes

```text
packages/payload-adapter/
├── src/
│   ├── generators/
│   │   ├── blocks.ts       # Enhance Block definitions (Hero, Stats, Features, Testimonials, CTA)
│   │   ├── collections.ts  # Add Pages collection with polymorphic 'layout' blocks field
│   │   └── seed.ts         # Populate initial pages & blocks in SQLite DB from sitespec.yaml
│   └── adapter.ts          # Wire up Pages collection generation
packages/astro-generator/
├── src/
│   ├── generator.ts        # Emit dynamic pages/[...slug].astro & BlockDispatcher.astro
│   └── pipeline/
│       └── 07-emit-files.ts # Inject dynamic CMS fetch & static fallback logic
tests/
├── unit/
│   ├── payload-pages-collection.test.ts # Verify Pages collection & seed output
│   └── astro-block-dispatcher.test.ts   # Verify BlockDispatcher & fallback rendering
```

## Implementation Phases

### Phase 1: Payload CMS Pages Collection & Block Enhancements
- Update `packages/payload-adapter/src/generators/collections.ts` to generate `Pages.ts` collection with a `layout` block zone.
- Update `packages/payload-adapter/src/generators/blocks.ts` ensuring all SiteSpec block types (Hero, Stats, Features, Testimonials, CTA, MediaGallery) are registered with matching fields.
- Update `packages/payload-adapter/src/generators/config.ts` to include `Pages` in the active collections list.

### Phase 2: Complete Database Page Seeder (`seed.ts`)
- Update `packages/payload-adapter/src/generators/seed.ts` to serialize all pages and sections from `sitespec.yaml` into `SEED_DATA.pages`.
- Ensure seeder inserts top-level routes (`home`, `about`, `services`, `contact`) into SQLite on startup if empty.

### Phase 3: Astro Dynamic `<BlockDispatcher />` & Offline Fallback
- Create `packages/astro-generator/src/interactive/templates/block-dispatcher.ts` emitting `BlockDispatcher.astro`.
- Update Astro page template generation to query `http://localhost:3000/api/pages?where[slug][equals]=${slug}` with `AbortController` (1500ms timeout).
- If successful, pass CMS blocks to `<BlockDispatcher />`; on failure/offline, pass compiled static `sitespec.yaml` blocks.

### Phase 4: Verification & Automated Tests
- Write unit tests for Payload `Pages` collection and `seed.ts` generator.
- Write unit tests for Astro `BlockDispatcher` rendering and offline fallback.
- Run `pnpm test` and verify clean build.
- Regenerate `my-headless-corp` and test live content editing in browser.
