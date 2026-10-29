# Implementation Plan: Astro Generator v1

**Branch**: `astro-generator` | **Date**: 2026-10-29 | **Spec**: [specs/003-astro-generator/spec.md](spec.md)

**Input**: Feature specification from `specs/003-astro-generator/spec.md` and user directives.

## Summary

Implement **Astro Generator v1** as a single cohesive epic integrating:
1. **Generator Core**: Transforms a validated SiteSpec v1 document into a complete, build-ready Astro project.
2. **Component Registry**: Curated library of deterministic, production-ready Astro components (Hero, FeatureGrid, Services, SplitContent, Stats, Testimonials, FAQ, CTA, ContactForm, RichText).
3. **Design Token System**: Compiles SiteSpec `designSystem` tokens into standard CSS custom properties (`--color-*`, `--font-*`, `--space-*`, etc.) ensuring intentional styling without wireframes.

The primary objective is establishing the first proof-of-concept milestone for the **"Specification Is The Product"** doctrine:
```
SiteSpec ──▶ Validate ──▶ Generate ──▶ Astro Website ──▶ npm run build ✅
```

## Technical Context

**Language/Version**: TypeScript 5.5+ / Node.js >= 20.0.0 (ESM modules).

**Primary Dependencies**:
- `@sitespec/core` (internal dependency for canonical types and validator)
- `astro` (`^4.16.0` or `^5.0.0` static brochure target in generated project)
- `yaml` (`^2.6.0` for parsing/serializing specifications)
- `zod` (`^3.23.8` for runtime options/registry schema validation)

**Storage**: File system emission (directory tree under designated output target, e.g. `dist/generated-site` or user-specified `--out-dir`).

**Testing**: Vitest (`vitest run`), snapshot tests, and golden project compilation tests (`astro build` execution validation).

**Target Platform**: Node.js CLI & TypeScript Library runtime; outputs static-first Astro web projects targeting any static host.

**Project Type**: Multi-package / Monorepo library & CLI extension (`packages/astro-generator` or integrated generator module inside `@sitespec/core` workspace).

**Performance Goals**: Complete generation of a 20-page brochure website in < 3 seconds; 100% deterministic byte-for-byte output across repeated runs.

**Constraints**:
- Pure deterministic compiler: Zero LLM / AI code generation at runtime (`Constitution Principle VI`).
- Target independence: Astro remains strictly an adapter; no Astro-specific concepts leak into SiteSpec (`Constitution Principle IV, VIII, XI`).
- Idempotency & Cleanliness: Regenerating replaces or cleanly updates generated assets without manual edits inside generated files (`Constitution Principle X`).
- No WordPress/CMS dependencies in v1: Scope strictly brochure static sites (`Constitution Principle V`).

**Scale/Scope**: v1 supports standard multi-page brochure sites (Home, standard pages, nested subpages, layouts, navigation, approved component registry, design tokens, metadata).

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

| Principle / Rule | Compliance Status | Justification / Notes |
|---|---|---|
| **I. The Specification Is The Product** | **PASS** | The generated Astro site is strictly a disposable, derived output. SiteSpec remains the authoritative source of truth. |
| **II. Specification First** | **PASS** | Generator operates strictly on validated SiteSpec v1 schemas. |
| **III. Single Source Of Truth** | **PASS** | Manual edits inside generated files are prohibited; regeneration overwrites files. |
| **IV. Framework-Agnostic Design** | **PASS** | Astro is encapsulated entirely inside the generator package. SiteSpec schema contains zero Astro syntax or assumptions. |
| **V. CMS-Agnostic Design** | **PASS** | Brochure v1 relies on `seedEntries` and static props. No CMS leakage. |
| **VI. Deterministic Generation Over AI** | **PASS** | The generator is a 100% deterministic compiler using static templates and an approved component registry. No LLM prompts at build time. |
| **VII. Human Review Before Generation** | **PASS** | Validated SiteSpec documents serve as the approved human blueprint. |
| **VIII. Replaceable Adapters** | **PASS** | The Astro generator implements an adapter interface (`SiteGenerator`) that can later be mirrored for Next.js, SvelteKit, etc. |
| **X. Regenerable Websites** | **PASS** | Given identical input, the generator produces byte-for-byte identical output. |
| **XI. Separation Of Concerns** | **PASS** | Generator code is decoupled from core schema and validation logic. |
| **Section 11.1 NO Direct AI Code Gen** | **PASS** | Components are authored deterministically in an approved registry. |
| **Section 11.2 NO Coupling to Astro** | **PASS** | Core SiteSpec model does not import Astro or assume Astro internals. |

**Gate Result**: APPROVED. All constitutional constraints strictly satisfied.

## Project Structure

### Documentation (this feature)

```text
specs/003-astro-generator/
├── spec.md              # Feature specification
├── plan.md              # This file
├── research.md          # Phase 0: Technical decisions and research findings
├── data-model.md        # Phase 1: Generator entities, registry schema & token maps
├── quickstart.md        # Phase 1: End-to-end validation guide (Spec -> Gen -> Build)
├── contracts/           # Phase 1: Public Generator API, CLI contracts, Component Registry interface
└── checklists/
    └── requirements.md  # Spec quality validation checklist
```

### Source Code (repository root)

```text
packages/astro-generator/        # Dedicated Astro generator package
├── package.json
├── tsconfig.json
├── src/
│   ├── index.ts                 # Public API exports
│   ├── generator.ts             # Main pipeline orchestration
│   ├── pipeline/
│   │   ├── 01-load-spec.ts      # Spec loader & pre-flight checks
│   │   ├── 02-resolve-tokens.ts # Design token -> CSS compiler
│   │   ├── 03-resolve-routes.ts # Page tree & route resolver
│   │   ├── 04-resolve-nav.ts    # Navigation & menu structure mapper
│   │   ├── 05-resolve-layout.ts # Layouts & template resolver
│   │   ├── 06-resolve-comps.ts  # Component composition & prop binder
│   │   └── 07-emit-files.ts     # File system emitter & cleaner
│   ├── registry/                # Approved Component Registry
│   │   ├── index.ts             # Registry lookup & contract validation
│   │   ├── types.ts             # Component metadata & prop schemas
│   │   └── templates/           # Production Astro component templates
│   │       ├── Hero.astro
│   │       ├── FeatureGrid.astro
│   │       ├── Services.astro
│   │       ├── SplitContent.astro
│   │       ├── Stats.astro
│   │       ├── Testimonials.astro
│   │       ├── FAQ.astro
│   │       ├── CTA.astro
│   │       ├── ContactForm.astro
│   │       └── RichText.astro
│   ├── templates/               # Project-level Astro templates
│   │   ├── config/
│   │   │   ├── astro.config.mjs.template
│   │   │   ├── package.json.template
│   │   │   └── tsconfig.json.template
│   │   ├── layouts/
│   │   │   ├── DefaultLayout.astro.template
│   │   │   ├── LandingLayout.astro.template
│   │   │   └── ContentLayout.astro.template
│   │   ├── components/
│   │   │   ├── BaseHead.astro.template
│   │   │   ├── Header.astro.template
│   │   │   └── Footer.astro.template
│   │   └── styles/
│   │       ├── reset.css
│   │       └── global.css.template
│   └── types.ts                 # Generator options & result types
tests/
├── unit/
│   ├── token-resolver.test.ts
│   ├── route-resolver.test.ts
│   ├── nav-resolver.test.ts
│   └── component-registry.test.ts
├── snapshot/
│   └── astro-project-snapshot.test.ts
└── golden/
    └── veridian-peak-build.test.ts  # Golden test: Generate + npm run build
```

**Structure Decision**: Place the generator in `packages/astro-generator` to cleanly separate the Astro implementation adapter from `@sitespec/core`. Wire the CLI command (`sitespec generate --target astro`) through the monorepo root or package export.

## Complexity Tracking

> No constitutional violations. No complexity exceptions required.
