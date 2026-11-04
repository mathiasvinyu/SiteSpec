# Implementation Plan: Template & Industry Accelerator System v1

**Branch**: `template-industry-accelerator-system-v1` | **Date**: 2026-11-04 | **Spec**: [spec.md](file:///Volumes/Sandbox/SiteSpec/specs/010-template-industry-accelerator-system-v1/spec.md)

**Input**: Feature specification from `specs/010-template-industry-accelerator-system-v1/spec.md`

## Summary

The Template & Industry Accelerator System v1 transforms SiteSpec from requiring every project to begin from scratch into a commercially scalable, reusable planning intelligence platform. By encapsulating domain expertise (recommended pages, content schemas, user journeys, conversion milestones, and design traits) into standardized, composable accelerators (e.g. Veterinary, Accounting, Legal, SaaS, Agency, Construction, Healthcare, Education), organizations can leapfrog discovery and planning while strictly preserving SiteSpec as the canonical source of truth and maintaining human review and governance.

The system is architected across modular packages:
1. `packages/accelerator-framework`: Core definitions, schemas, interfaces, lifecycle models, and composition semantics.
2. `packages/accelerator-validation`: Strict syntactic and semantic validators for accelerator packages and models.
3. `packages/accelerator-registry`: In-memory and file-system registries supporting versioning, indexing, discovery, and packaging.
4. `packages/industry-models`: Reusable planning assets and the 8 reference industry accelerators.
5. `packages/accelerator-engine`: Deterministic application and composition engine generating SiteSpec blueprint recommendations.
6. `packages/accelerator-recommendation`: Explainable, weighted scoring recommendation engine matching business profiles to accelerators.
7. `packages/accelerator-authoring`: Tooling to author, extract from existing SiteSpecs, and package custom organization accelerators.
8. `packages/accelerator-governance`: Diffing against accelerator baselines, upgrade impact analyzers, and audit logging.
9. `packages/cli-commands`: CLI commands for listing, inspecting, recommending, validating, and applying accelerators.

## Technical Context

**Language/Version**: TypeScript 5.4+, Node.js 20+ ESM
**Primary Dependencies**: Commander.js (CLI), Zod (schema validation), Vitest (testing)
**Storage**: File system accelerator catalogs (`.sitespec/accelerators/` and packaged industry bundles), in-memory registries
**Testing**: Vitest (Unit tests, Contract tests, Golden specification tests, Composition determinism tests, Cross-industry matrix tests)
**Target Platform**: Cross-platform (macOS/Linux/CI environments)
**Project Type**: Monorepo packages (ESM libraries and CLI commands)
**Performance Goals**: Accelerator recommendation < 25ms; Registry resolution & validation < 10ms; Composition & blueprint generation pass < 200ms
**Constraints**:
- Absolute technology independence: Zero framework-specific (Astro, Next.js), CMS-specific (WordPress, ACF, Sanity, Payload), or cloud-specific constructs allowed in accelerator models.
- SiteSpec is the product: Accelerators emit canonical SiteSpec blueprint recommendations, never production source code directly.
- Mandatory governance: Accelerators guide and propose; human-in-the-loop review and approval are strictly required before code generation.

## Constitution Check

*GATE: Verified against `.specify/memory/constitution.md`*

| Principle | Check | Status |
| :--- | :--- | :--- |
| **I. The Specification Is The Product** | Accelerators operate exclusively at the planning layer; output is a canonical SiteSpec. | PASS |
| **II. Specification First** | Schemas and contracts defined prior to implementation code. | PASS |
| **III. Single Source Of Truth** | Canonical SiteSpec remains the sole authoritative representation after accelerator application. | PASS |
| **IV. Framework-Agnostic Design** | Page, route, and layout templates use abstract domain semantics with zero frontend framework references. | PASS |
| **V. CMS-Agnostic Design** | Content guidance models use abstract entities, fields, and taxonomies without CMS-specific constructs. | PASS |
| **VI. Deterministic Generation** | Composition and blueprint recommendation engines are 100% deterministic functions of inputs. | PASS |
| **VII. Human Review Before Generation** | Applied recommendations are staged for human review and diff approval before finalization. | PASS |
| **IX. Versionable Specifications** | Accelerators and resulting specifications follow strict SemVer and content hashing. | PASS |
| **XI. Separation Of Concerns** | Clean boundaries: framework $\to$ registry $\to$ models $\to$ engine $\to$ recommendation $\to$ authoring. | PASS |
| **XIV. Automation With Human Oversight** | AI/Accelerators propose recommendations; humans authorize publication and generation. | PASS |

---

## Project Structure

### Documentation (this feature)

```text
specs/010-template-industry-accelerator-system-v1/
├── spec.md              # Feature specification
├── plan.md              # This implementation plan
├── research.md          # Technical decisions and rationale
├── data-model.md        # Entity definitions and relationships
├── quickstart.md        # Quickstart CLI and programmatic guide
├── contracts/           # TypeScript contract interfaces
│   ├── accelerator.contract.ts
│   ├── registry.contract.ts
│   ├── engine.contract.ts
│   └── recommendation.contract.ts
└── checklists/
    └── requirements.md  # Quality validation checklist
```

### Source Code (repository root)

```text
packages/
├── accelerator-framework/
│   ├── src/
│   │   ├── types.ts
│   │   ├── constants.ts
│   │   └── index.ts
│   └── package.json
├── accelerator-validation/
│   ├── src/
│   │   ├── schemas.ts
│   │   ├── validator.ts
│   │   └── index.ts
│   └── package.json
├── accelerator-registry/
│   ├── src/
│   │   ├── registry.ts
│   │   ├── file-system-backend.ts
│   │   ├── memory-backend.ts
│   │   └── index.ts
│   └── package.json
├── industry-models/
│   ├── src/
│   │   ├── accounting/
│   │   ├── legal/
│   │   ├── veterinary/
│   │   ├── healthcare/
│   │   ├── construction/
│   │   ├── agency/
│   │   ├── saas/
│   │   ├── education/
│   │   └── index.ts
│   └── package.json
├── accelerator-engine/
│   ├── src/
│   │   ├── composer.ts
│   │   ├── applicator.ts
│   │   ├── impact-analyzer.ts
│   │   └── index.ts
│   └── package.json
├── accelerator-recommendation/
│   ├── src/
│   │   ├── matcher.ts
│   │   ├── recommender.ts
│   │   └── index.ts
│   └── package.json
├── accelerator-authoring/
│   ├── src/
│   │   ├── extractor.ts
│   │   ├── packager.ts
│   │   └── index.ts
│   └── package.json
├── accelerator-governance/
│   ├── src/
│   │   ├── diff.ts
│   │   ├── audit.ts
│   │   └── index.ts
│   └── package.json
└── cli-commands/
    └── src/
        └── accelerators.ts
```

---

## Milestone Execution Plan

### M1: Accelerator Framework Foundation
- Define `Accelerator`, `DiscoveryGuidance`, `ArchitectureGuidance`, `ContentGuidance`, `DesignGuidance`, `Rules`, and `Metadata` types in `packages/accelerator-framework`.
- Implement runtime validation with Zod in `packages/accelerator-validation` with diagnostic reporting.

### M2: Accelerator Registry
- Implement `AcceleratorRegistry` with `FileSystemRegistryBackend` and `MemoryRegistryBackend` in `packages/accelerator-registry`.
- Support SemVer resolution, multi-tier scoping (`core`, `organization`, `private`, `public`), and indexing.

### M3: Industry Knowledge Model & Reference Accelerators
- Model domain knowledge in `packages/industry-models`.
- Author complete reference accelerators:
  1. Accounting Firm (`core:accounting-firm`)
  2. Law Firm (`core:law-firm`)
  3. Veterinary Clinic (`core:veterinary-clinic`)
  4. Healthcare Practice (`core:healthcare-practice`)
  5. Construction Builder (`core:construction-builder`)
  6. Marketing Agency (`core:marketing-agency`)
  7. B2B SaaS (`core:b2b-saas`)
  8. Education Academy (`core:education-academy`)

### M4: Accelerator Application Engine
- Implement `AcceleratorApplicationEngine` in `packages/accelerator-engine`.
- Transform accelerator guidance into canonical SiteSpec blueprint recommendations (pages, navigation, content entities, design tokens).

### M5: Recommendation Engine
- Implement `RecommendationEngine` in `packages/accelerator-recommendation`.
- Multi-factor scoring matching business profiles to ranked accelerators with confidence scores and explainable rationale.

### M6: Accelerator Governance & Baseline Diffing
- Implement baseline diffing and upgrade analysis in `packages/accelerator-governance`.
- Track provenance, modifications against accelerator baselines, and review cycle integration.

### M7: Organization Accelerators & Custom Authoring
- Implement extraction and authoring tools in `packages/accelerator-authoring`.
- Allow extracting accelerators from approved SiteSpecs and parameterizing client variables.

### M8: Accelerator Composition
- Implement multi-accelerator and modular template composition in `packages/accelerator-engine/composer.ts`.
- Support combining: Base Industry Accelerator + Modular Feature Accelerators + Company Preferences + Project Overrides.

### M9: CLI Integration
- Implement `sitespec accelerators` CLI commands in `packages/cli-commands`:
  - `sitespec accelerators list`
  - `sitespec accelerators inspect <id>`
  - `sitespec accelerators recommend`
  - `sitespec accelerators apply <id>`
  - `sitespec accelerators validate <path>`

### M10: Cross-Industry Validation & Matrix Testing
- Vitest suite running complete application, composition, and validation across all 8 reference industries.
- Golden tests asserting 100% deterministic canonical SiteSpec output and zero framework/CMS leakage.

