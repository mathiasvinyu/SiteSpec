# Implementation Plan: Adapter Ecosystem Expansion v1

**Branch**: `adapter-ecosystem-expansion` | **Date**: 2026-11-03 | **Spec**: [spec.md](file:///Volumes/Sandbox/SiteSpec/specs/009-adapter-ecosystem-expansion-v1/spec.md)

**Input**: Feature specification from `specs/009-adapter-ecosystem-expansion-v1/spec.md`

## Summary

The Adapter Ecosystem Expansion transforms SiteSpec from a fixed generator pipeline (Astro + WordPress + Cloudflare) into an open, standardized, capability-driven adapter platform. The primary architectural objective is validating that **The Specification Is The Product; Everything Else Is An Adapter**.

To prevent divergent contracts, the expansion follows a strict architectural sequence:
1. Establish common base contracts and lifecycle hooks (`adapter-framework`).
2. Establish the dynamic discovery and query registry (`adapter-registry`).
3. Migrate existing baseline targets (Astro, WordPress, Cloudflare) into the new framework as a hard gate.
4. Implement Next.js to prove multi-frontend framework independence from a single SiteSpec.
5. Implement Vercel and Netlify deployment adapters to prove hosting substitutability.
6. Implement Sanity and Payload CMS adapters to prove content model portability across document and collection architectures.
7. Integrate unified CLI commands (`adapters list/inspect`, `generate --target/--cms`, `deploy --provider`) and golden end-to-end matrix tests.

## Technical Context

**Language/Version**: TypeScript 5.4+, Node.js 20+ ESM
**Primary Dependencies**: Commander.js (CLI), Zod (schema validation), Vitest (testing)
**Storage**: File system outputs (generated project trees, schemas, deployment packages)
**Testing**: Vitest (Contract tests, Golden specification tests, compatibility matrix tests, E2E generation builds)
**Target Platform**: Cross-platform (macOS/Linux/CI environments)
**Project Type**: Monorepo packages (ESM libraries and CLI commands)
**Performance Goals**: Adapter discovery & compatibility resolution < 50ms; Generation pass < 5s for standard 50-page SiteSpec
**Constraints**:
- Absolute framework independence: No adapter-specific concepts or keys may enter SiteSpec schemas or planning engines.
- Existing generators must continue to produce identical output via the migrated adapter interfaces.
- Hard gate: Existing targets must migrate to the new framework before new adapters are introduced.

## Constitution Check

*GATE: Verified against `.specify/memory/constitution.md`*

| Principle | Check | Status |
| :--- | :--- | :--- |
| **I. The Specification Is The Product** | All adapters consume canonical SiteSpec; no adapter alters the specification. | PASS |
| **II. Specification First** | Specification and contracts defined prior to implementation code. | PASS |
| **III. Single Source Of Truth** | SiteSpec remains the sole canonical definition across Astro, Next.js, Sanity, Payload. | PASS |
| **IV. Framework-Agnostic Design** | Frontend adapters (Astro, Next.js) consume standard route & component models. | PASS |
| **V. CMS-Agnostic Design** | CMS adapters (WordPress, Sanity, Payload) consume standard content models and field schemas. | PASS |
| **VIII. Replaceable Adapters** | Adapters adhere to interchangeable contracts (`FrontendAdapter`, `CMSAdapter`, `DeploymentAdapter`). | PASS |
| **X. Regenerable Websites** | Deterministic outputs generated from the exact same SiteSpec input. | PASS |
| **XI. Separation Of Concerns** | Planning, governance, and blueprinting layers remain untouched. | PASS |

## Project Structure

### Documentation & Design (this feature)
```text
specs/009-adapter-ecosystem-expansion-v1/
├── spec.md
├── plan.md
├── research.md
├── data-model.md
├── quickstart.md
└── contracts/
    ├── adapter-contracts.ts
    └── registry-contracts.ts
```

### Monorepo Packages to Create & Modify

```text
packages/
├── adapter-framework/          # Base adapter contracts, lifecycle interfaces, diagnostics
├── adapter-registry/           # Dynamic discovery, registration, lookup & capability queries
├── adapter-validation/         # Contract checking, capability schema validation, compatibility reporting
├── astro-adapter/              # Migrated Astro frontend adapter (wrapping astro-generator)
├── wordpress-adapter/          # Migrated WordPress CMS adapter (ACF + WPGraphQL unified)
├── cloudflare-adapter/         # Migrated Cloudflare deployment adapter
├── nextjs-adapter/             # Next.js App Router / React Server Components frontend adapter
├── vercel-adapter/             # Vercel deployment adapter
├── netlify-adapter/            # Netlify deployment adapter
├── sanity-adapter/             # Sanity Studio v3 CMS adapter
├── payload-adapter/            # Payload CMS v3 collections/globals adapter
└── cli-commands/               # sitespec adapters list/inspect, generate flags, deploy flags
```

---

## Phased Implementation Milestones

### Milestone 1 (M1): Adapter Framework Architecture (`packages/adapter-framework`)
- Define standard base types: `BaseAdapter`, `AdapterCategory`, `DiagnosticItem`.
- Define categorical contracts: `FrontendAdapter`, `CMSAdapter`, `DeploymentAdapter`.
- Define capability models: `FrontendCapabilities`, `CMSCapabilities`, `DeploymentCapabilities`.
- Implement shared validation results and execution contexts.
- Write unit tests for contract typing and interface constraints.

### Milestone 2 (M2): Adapter Registry & Validation Engine (`packages/adapter-registry`, `packages/adapter-validation`)
- Implement `AdapterRegistry`: register, retrieve by category, list, and filter by capability.
- Implement contract validator: runtime assertion verifying adapters implement mandatory methods.
- Implement `CompatibilityEngine`: inspect SiteSpec requirements vs adapter capabilities.
- Write unit tests for registry queries, contract enforcement, and compatibility reports.

### Milestone 3 (M3): Existing Adapter Migration (Hard Gate)
- **Astro Migration**: Wrap `packages/astro-generator` into `AstroFrontendAdapter` satisfying `FrontendAdapter`.
- **WordPress Migration**: Wrap `packages/wordpress-adapter` into `WordPressCMSAdapter` satisfying `CMSAdapter`.
- **Cloudflare Migration**: Wrap `packages/cloudflare-adapter` into `CloudflareDeploymentAdapter` satisfying `DeploymentAdapter`.
- Register all baseline adapters in the registry.
- Run baseline verification: prove existing test suites pass through the adapter contracts with zero behavioral regressions.

### Milestone 4 (M4): Next.js Frontend Adapter (`packages/nextjs-adapter`)
- Implement `NextJsFrontendAdapter` implementing `FrontendAdapter`.
- Implement SiteSpec-to-Next.js compilation:
  - App Router structure (`app/` directory).
  - Framework-agnostic route translation (`pages` -> layout + page files).
  - Design token mapping (colors, typography, spacing into CSS/Tailwind config).
  - Component template mapping.
- Implement Next.js project builder validation: ensure generated app passes syntax and build validation.
- Write golden specification tests: Generate Astro vs Next.js from the same SiteSpec.

### Milestone 5 (M5): Vercel Deployment Adapter (`packages/vercel-adapter`)
- Implement `VercelDeploymentAdapter` implementing `DeploymentAdapter`.
- Declare capabilities (`staticHosting`, `serverlessFunctions`, `edgeFunctions`, `previewDeployments`).
- Implement `validate()`, `package()`, and `deploy()` lifecycle handlers.
- Generate `vercel.json` and deployment artifact bundles.
- Add test suites for build packaging and deployment hooks.

### Milestone 6 (M6): Netlify Deployment Adapter (`packages/netlify-adapter`)
- Implement `NetlifyDeploymentAdapter` implementing `DeploymentAdapter`.
- Declare capabilities (`staticHosting`, `serverlessFunctions`, `customDomains`).
- Implement `validate()`, `package()`, and `deploy()` lifecycle handlers.
- Generate `netlify.toml` and packaging artifacts.
- Add test suites for Netlify build bundles and lifecycle calls.

### Milestone 7 (M7): Sanity CMS Adapter (`packages/sanity-adapter`)
- Implement `SanityCMSAdapter` implementing `CMSAdapter`.
- Map SiteSpec content models to Sanity Studio v3 schemas:
  - Document types (`defineType`, `defineField`).
  - Field mappings: string, text, number, boolean, datetime, image, slug.
  - Relationship references (`type: 'reference'`).
  - Global settings / singletons.
- Generate studio configuration (`sanity.config.ts`).
- Add tests validating generated Sanity schemas against schema rules.

### Milestone 8 (M8): Payload CMS Adapter (`packages/payload-adapter`)
- Implement `PayloadCMSAdapter` implementing `CMSAdapter`.
- Map SiteSpec content models to Payload CMS v3 collections and globals:
  - Collection configs (`slug`, `fields`, `admin`).
  - Global configs (`globals/` definitions).
  - Relationship fields (`type: 'relationship'`).
  - Upload/media collections.
- Generate `payload.config.ts`.
- Add tests validating generated Payload configs against schema rules.

### Milestone 9 (M9): CLI Integration
- Add `sitespec adapters list` and `sitespec adapters inspect <id>` commands.
- Extend `sitespec generate`:
  - Support `--target <astro|nextjs>`.
  - Support `--cms <wordpress|sanity|payload>`.
  - Execute pre-flight compatibility check before code generation.
- Extend `sitespec deploy`:
  - Support `--provider <cloudflare|vercel|netlify>`.
  - Execute pre-flight credential and environment validation.

### Milestone 10 (M10): Cross-Adapter Matrix & Golden Specification Testing
- Create automated Golden SiteSpec test suite:
  - 1 Canonical SiteSpec input.
  - Target matrix: Frontend (Astro, Next.js) × CMS (WordPress, Sanity, Payload) × Deployment (Cloudflare, Vercel, Netlify).
- Validate identical content hierarchy and token consistency across all outputs.
- Verify zero regression in existing workflows.

