# Implementation Plan: Full Payload CMS App Scaffolding & Seed Synchronization

**Branch**: `feature/headless-payload-cms` | **Date**: 2026-11-13 | **Spec**: [spec.md](./spec.md)

**Input**: Feature specification from `/specs/017-payload-cms-app-scaffolding/spec.md`

## Summary

Extend `@sitespec/payload-adapter` from emitting individual `.ts` collection files into scaffolding a complete, bootable **Payload CMS 3.0 standalone application**. The generator will output Next.js configurations, `payload.config.ts` linking all generated collections, SQLite/PostgreSQL database adapters, and an automated mock data seeder ensuring immediate zero-empty-state operation.

## Technical Context

**Language/Version**: TypeScript 5.5+ (ES2022 target, NodeNext modules)  
**Primary Dependencies**: `@sitespec/core`, `@sitespec/adapter-framework`, `@sitespec/payload-adapter`  
**Emitted Dependencies**: `payload` (^3.0.0), `@payloadcms/next`, `@payloadcms/db-sqlite`, `@payloadcms/db-postgres`, `@payloadcms/richtext-lexical`  
**Storage**: SQLite (`file:./payload.db`) locally; PostgreSQL in production  
**Testing**: Vitest (`packages/payload-adapter/tests/app-scaffolding.test.ts`)  
**Target Platform**: Node.js 20+, Next.js 15, Payload 3.x  
**Project Type**: Code Generator / CMS Adapter  
**Performance Goals**: Generate full CMS project files in $< 500\text{ms}$; instant first-launch seed execution  
**Constraints**: Zero required external database setup for local dev; strict compliance with `CMSAdapter` contract.

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

- [x] **Principle I (The Specification Is The Product)**: All collection schemas, fields, and default data are derived 100% from `SiteSpec` content models and mock datasets.
- [x] **Principle V (CMS-Agnostic Design)**: The abstract content model remains completely independent of Payload CMS internals.
- [x] **Principle VI (Deterministic Generation)**: Code emission is 100% repeatable with exact file parity and deterministic seed output.
- [x] **Principle VIII (Replaceable Adapters)**: Payload is an implementation adapter satisfying the standard `CMSAdapter` interface.

## Project Structure

### Documentation (this feature)

```text
specs/017-payload-cms-app-scaffolding/
├── spec.md              # Feature specification
├── plan.md              # Implementation plan
├── research.md          # Payload 3.0 App Router architecture
└── tasks.md             # Actionable task list
```

### Source Code

```text
packages/payload-adapter/
├── src/
│   ├── adapter.ts                     # Extend generate() to emit full app bundle
│   ├── index.ts                       # Main exports
│   └── generators/
│       ├── collections.ts             # Collection schema generator
│       ├── config.ts                  # Central payload.config.ts generator
│       ├── seed.ts                    # Automated seed data generator
│       └── app-files.ts               # package.json, tsconfig, next.config, .env templates
└── tests/
    ├── collections.test.ts            # Existing schema tests
    ├── contract.test.ts               # Existing contract validation tests
    └── app-scaffolding.test.ts        # Full application generation test suite
```

## Implementation Phases

### Phase 1: App Config & Infrastructure Templates
- Create `packages/payload-adapter/src/generators/config.ts` to generate `payload.config.ts`.
- Create `packages/payload-adapter/src/generators/app-files.ts` to generate `package.json`, `tsconfig.json`, `next.config.mjs`, and `.env.example`.
- Emit standard `Users` and `Media` collections.

### Phase 2: Mock Data Seeder Generation
- Create `packages/payload-adapter/src/generators/seed.ts` to convert SiteSpec mock data hydration into an automated Local API seeding script (`src/seed.ts`).
- Wire `seed()` into `onInit` in `payload.config.ts`.

### Phase 3: Adapter Integration & Contract Conformance
- Update `PayloadCMSAdapter.generate()` in `packages/payload-adapter/src/adapter.ts` to write all application files to `outDir`.
- Update `packages/payload-adapter/package.json` and build scripts.

### Phase 4: Automated Testing & Verification
- Add comprehensive test suite in `packages/payload-adapter/tests/app-scaffolding.test.ts`.
- Verify full monorepo passes typecheck and test runs (`pnpm test`).
