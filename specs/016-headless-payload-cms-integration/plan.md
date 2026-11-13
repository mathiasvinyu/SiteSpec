# Implementation Plan: Headless Payload CMS Client & Dynamic Data Ingestion

**Branch**: `feature/headless-payload-cms` | **Date**: 2026-11-13 | **Spec**: [spec.md](./spec.md)

**Input**: Feature specification from `/specs/016-headless-payload-cms-integration/spec.md`

## Summary

Implement Step 1 of the Headless CMS integration milestone: generate a zero-dependency, type-safe Payload CMS REST client (`src/lib/payload-client.ts`) and dynamic data ingestion pipeline inside `@sitespec/astro-generator`, ensuring deterministic fallback to local seed data whenever Payload is unconfigured or unreachable.

## Technical Context

**Language/Version**: TypeScript 5.5+ (ES2022 target, NodeNext modules)  
**Primary Dependencies**: `@sitespec/core`, `@sitespec/astro-generator`, native `fetch` with `AbortSignal`  
**Storage**: N/A (Emitted client queries HTTP REST endpoints or reads local JSON)  
**Testing**: Vitest (`packages/astro-generator/tests/payload-client.test.ts`)  
**Target Platform**: Node.js 20+, Astro 4+  
**Project Type**: Generator Compiler & Client Library  
**Performance Goals**: Network request timeout $< 3000\text{ms}$; offline build $< 2\text{s}$  
**Constraints**: Zero unhandled rejections during build time; strictly backwards-compatible with standard SSG builds.

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

- [x] **Principle I (The Specification Is The Product)**: Canonical entities are defined in `spec.contentModel.contentTypes`. Emitted client code is strictly derived output.
- [x] **Principle IV (Framework-Agnostic Design)**: The canonical SiteSpec schema remains completely decoupled from Astro and Payload specific APIs.
- [x] **Principle V (CMS-Agnostic Design)**: Payload is an interchangeable adapter; the data-fetching layer maps abstract collections to REST endpoints.
- [x] **Principle VI (Deterministic Generation)**: When Payload is offline or unconfigured, fallback to `mock-content.json` guarantees 100% deterministic, repeatable builds.

## Project Structure

### Documentation (this feature)

```text
specs/016-headless-payload-cms-integration/
├── spec.md              # Feature specification
├── plan.md              # This implementation plan
├── research.md          # Payload REST API & fallback research
├── data-model.md        # Emitted client contracts & query interfaces
└── quickstart.md        # Developer setup & .env guide
```

### Source Code

```text
packages/astro-generator/
├── src/
│   ├── generator.ts                   # Add payload-client and .env.example file emissions
│   ├── types.ts                       # Add cms option to GenerateOptions
│   └── pipeline/
│       ├── 06-resolve-comps.ts        # Update getStaticPaths snippet with live/fallback try-catch
│       └── 07-payload-client.ts       # Code template for src/lib/payload-client.ts
└── tests/
    └── payload-client.test.ts         # Unit & integration tests for client & route generation
```

## Implementation Phases

### Phase 1: Client Code Template & Types
- Update `packages/astro-generator/src/types.ts` to include `cms?: 'payload' | 'none'`.
- Implement `packages/astro-generator/src/pipeline/07-payload-client.ts` to generate `src/lib/payload-client.ts`.
- Add `.env.example` emission to `packages/astro-generator/src/generator.ts`.

### Phase 2: Dynamic Page Ingestion (`06-resolve-comps.ts`)
- Update `renderAstroPage()` to emit an async `getStaticPaths()` resolver that:
  1. Attempts `payloadClient.find(collectionSlug)`.
  2. Falls back cleanly to `mock-content.json` on network failure, timeout, or missing server URL.

### Phase 3: Automated Testing & Verification
- Add `packages/astro-generator/tests/payload-client.test.ts`.
- Verify code generation when `cms: 'payload'` is active.
- Verify that standard offline compilation succeeds with zero errors.
- Run `pnpm test` and `pnpm run test:browser`.
