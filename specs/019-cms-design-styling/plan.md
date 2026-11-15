# Implementation Plan: Automated CMS Design System & Admin Styling Synchronization

**Branch**: `feature/019-cms-styling` | **Date**: 2026-11-15 | **Spec**: [specs/019-cms-design-styling/spec.md](file:///Volumes/Sandbox/SiteSpec/specs/019-cms-design-styling/spec.md)

**Input**: Feature specification from `specs/019-cms-design-styling/spec.md`

---

## 1. Summary

When a headless website instance is created (via `sitespec spin` or `@sitespec/payload-adapter`), the generated CMS admin interface must not default to generic, unbranded styles. This plan defines the technical architecture to compile and inject canonical `designSystem` tokens (brand name, primary/secondary colors, light/dark mode elevation tokens, typography, and custom SVG logos) into the CMS admin upon generation.

The core implementation consists of:
1. **`CMSThemeCompiler`** in `@sitespec/adapter-framework`: A centralized transformer that accepts a canonical `SiteSpecV1` and emits platform-specific admin theme descriptors.
2. **Payload CMS 3.x Theming in `@sitespec/payload-adapter`**:
   - Compiles and writes `src/app/(payload)/custom.scss` mapping brand colors to Payload's CSS custom property theme hierarchy (`--theme-elevation-*`, `--theme-primary`, `--theme-text-color`).
   - Generates brand graphic React components: `BrandLogo.tsx` and `BrandIcon.tsx`.
   - Links custom branding into `payload.config.ts` (`admin.components.graphics.Logo`, `Icon`, and `meta.titleSuffix`).
3. **Automated Contrast Guarantee**: Extends contrast utility calculations from `@sitespec/core` to guarantee button text and badges meet WCAG AA (4.5:1) standards against dynamic brand primary colors.

---

## 2. Technical Context

- **Language/Version**: TypeScript 5.5+, Node.js >= 20.0.0
- **Primary Dependencies**: Payload CMS 3.x, Next.js 15, SCSS / CSS Custom Properties, Zod (AST validation)
- **Target Architecture**: Monorepo packages (`@sitespec/adapter-framework`, `@sitespec/payload-adapter`, `@sitespec/core`)
- **Testing Framework**: Vitest (Unit & Integration tests)
- **Constraints**:
  - Zero runtime dependencies added to generated Astro sites.
  - No alteration of core Payload v3 responsive grid or modal logic.
  - Deterministic file generation (same spec inputs produce identical CSS/SCSS outputs).

---

## 3. Constitution Check

*GATE: Must pass before Phase 0 research. Re-checked after Phase 1 design.*

| Principle | Check | Status | Notes |
| :--- | :--- | :---: | :--- |
| **I. The Specification Is The Product** | Does the styling originate entirely from `sitespec.yaml`? | **PASS** | Brand colors, fonts, and assets are sourced directly from `spec.designSystem` and `spec.site`. |
| **III. Single Source of Truth** | Are there duplicate styling definitions? | **PASS** | The same color tokens used by Astro (`var(--color-brand-primary)`) drive the CMS SCSS variables. |
| **IV & V. Framework & CMS Agnostic** | Is the theming engine coupled to Payload alone? | **PASS** | Abstract contract `CMSThemeCompiler` lives in `adapter-framework`, decoupled from specific CMS targets. |
| **VI. Deterministic Generation** | Are colors and logos generated deterministically? | **PASS** | Pure functional compilers mapping exact tokens to CSS/SVG without AI hallucination. |
| **X. Regenerable Websites** | Can CMS styling be regenerated cleanly? | **PASS** | Running `sitespec generate` or `sitespec spin` overwrites and resynchronizes `custom.scss` and brand graphics. |

---

## 4. Phase 0: Research & Key Design Decisions

See [specs/019-cms-design-styling/research.md](file:///Volumes/Sandbox/SiteSpec/specs/019-cms-design-styling/research.md) for detailed technical findings:
- **Decision 1**: Target Payload 3's official CSS custom properties:
  - `--theme-elevation-500` and `--theme-primary-*` overrides for primary action buttons.
  - `--theme-bg` and `--theme-input-bg` for consistent neutral backgrounds.
- **Decision 2**: Brand Logo / Icon generation:
  - Emit self-contained SVG React components (`BrandLogo.tsx`, `BrandIcon.tsx`) using the site's brand name, font, and primary color if no external `logoUrl` is defined.
  - Register them in `payload.config.ts` under `admin.components.graphics.Logo` and `admin.components.graphics.Icon`.
- **Decision 3**: Contrast enforcement:
  - Calculate relative luminance ($L = 0.2126R + 0.7152G + 0.0722B$) to automatically choose white (`#ffffff`) or dark slate (`#0f172a`) text on branded action buttons.

---

## 5. Phase 1: Data Model, Contracts & File Structure

### Artifacts Emitted
```text
specs/019-cms-design-styling/
├── spec.md               # User requirements & functional criteria
├── plan.md               # Implementation strategy (this document)
├── research.md           # Research findings & Payload CSS token analysis
├── data-model.md         # Schema definitions for CMSThemeConfig
├── quickstart.md         # Verification guide for developers
└── contracts/
    └── cms-theme.ts      # TypeScript interfaces for theme compiler
```

### Proposed Codebase Changes
1. **`packages/adapter-framework`**:
   - `src/theme/cms-theme-compiler.ts`: Base compiler contract & contrast utility.
   - `src/theme/types.ts`: `CMSThemeConfig`, `CMSThemeArtifacts`.
   - `src/index.ts`: Export theme utilities.
2. **`packages/payload-adapter`**:
   - `src/generators/styling.ts`: Generates `custom.scss`, `BrandLogo.tsx`, and `BrandIcon.tsx`.
   - `src/adapter.ts`: Integrates styling generation into `generate()` pipeline.
   - `src/generators/config.ts`: Wires `admin.components.graphics` and `meta` in `payload.config.ts`.
3. **`my-headless-corp`**:
   - Synchronize live files to demonstrate custom styling immediately.

---

## 6. Execution Gates & Validation
- Unit test in `packages/payload-adapter/tests/app-scaffolding.test.ts` verifying `custom.scss` and brand graphics emission.
- Integration test checking that `sitespec spin` produces a styled CMS app.
- Full workspace test suite execution (`pnpm test`) passing with 100% green status.
