# Implementation Plan: Studio Visual Builder Integration & Two-Way CMS Schema Sync

**Branch**: `feature/023-studio-cms-sync` | **Date**: 2026-11-15 | **Spec**: [specs/023-studio-cms-sync/spec.md](file:///Volumes/Sandbox/SiteSpec/specs/023-studio-cms-sync/spec.md)

---

## 1. Summary

This plan implements the **Studio Visual Builder Integration and Two-Way CMS Sync** (Feature 023). It enables marketing and editorial teams to compose dynamic pages via modular blocks (Hero, Features, Testimonials, CTA, RichText) in headless CMS admin studios (Payload, Sanity, WordPress), with deterministic server-side rendering and visual studio inspector attributes in Astro frontend applications.

---

## 2. Technical Context

- **Language/Version**: TypeScript 5.5+, Node.js >= 20.0.0
- **Target Monorepo Packages**:
  - `@sitespec/adapter-framework`
  - `@sitespec/payload-adapter`
  - `@sitespec/astro-generator`
- **Testing Framework**: Vitest (Unit & Integration tests)
- **Constraints**:
  - Zero external client runtime libraries needed for Astro rendering.
  - Full adherence to SiteSpec Constitution (CMS-agnostic, deterministic generation).

---

## 3. Constitution Check

| Principle | Check | Status | Notes |
| :--- | :--- | :---: | :--- |
| **I. The Specification Is The Product** | Canonical BlockDefinition model defines layouts? | **PASS** | Yes, declarative block schema independent of CMS. |
| **IV. Framework-Agnostic Design** | Can blocks compile to any frontend framework? | **PASS** | Block JSON is plain data; Astro / Next.js can consume it. |
| **V. CMS-Agnostic Design** | Does block sync work across Payload, Sanity, WordPress? | **PASS** | Canonical adapter transforms to each target schema. |
| **VI. Deterministic Generation** | Is block code generation 100% reproducible? | **PASS** | Pure code generation without non-deterministic LLM runtime calls. |

---

## 4. Phase 0: Research & Key Design Decisions

See [specs/023-studio-cms-sync/research.md](file:///Volumes/Sandbox/SiteSpec/specs/023-studio-cms-sync/research.md):
- **Decision 1**: Define `SiteSpecBlock` and `BlockDefinition` in `@sitespec/adapter-framework/blocks`.
- **Decision 2**: Implement `BlockRenderer.astro` in `@sitespec/astro-generator/src/registry/templates/BlockRenderer.astro`.
- **Decision 3**: Generate Payload 3.x `blocks` collection configurations in `@sitespec/payload-adapter`.

---

## 5. Phase 1: Data Model, Contracts & File Structure

### Artifacts Emitted
```text
specs/023-studio-cms-sync/
├── spec.md               # User scenarios and functional requirements
├── plan.md               # Implementation strategy (this file)
├── research.md           # Block architecture & dynamic dispatcher research
├── data-model.md         # Block entity schemas & interfaces
├── quickstart.md         # Developer verification steps
└── contracts/
    └── blocks.ts         # TypeScript interfaces for block definitions
```

### Proposed Codebase Changes
1. **`packages/adapter-framework`**:
   - `src/blocks/types.ts`: Canonical `BlockDefinition`, `BlockField`, `SiteSpecBlock` types.
   - `src/index.ts`: Export block types and helper utilities.
2. **`packages/astro-generator`**:
   - `src/registry/templates/BlockRenderer.astro`: Dynamic dispatcher component mapping `blockType` to Astro components.
   - `src/registry/index.ts`: Register `BlockRenderer` in component registry.
   - `tests/block-renderer.test.ts`: Unit tests verifying block dispatching and fallback boundaries.
3. **`packages/payload-adapter`**:
   - `src/generators/blocks.ts`: Generates standard Payload 3.x Block configurations (`HeroBlock.ts`, `FeaturesBlock.ts`, `CtaBlock.ts`).

---

## 6. Execution Gates & Validation
- Unit tests verifying block schema generation and Astro block dispatcher.
- Full workspace test suite execution (`pnpm test`) passing 100% green.
