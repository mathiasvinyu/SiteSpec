# Research: Template & Industry Accelerator System v1

**Feature Branch**: `template-industry-accelerator-system-v1`
**Date**: 2026-11-04
**Spec**: [spec.md](file:///Volumes/Sandbox/SiteSpec/specs/010-template-industry-accelerator-system-v1/spec.md)

## Overview & Technical Inquiries

The Template & Industry Accelerator System v1 introduces reusable planning intelligence into SiteSpec. It allows projects to leapfrog starting from a blank canvas by applying battle-tested industry accelerators (Accounting, Legal, Veterinary, Healthcare, Construction, Agency, SaaS, Education) and composing them with company-specific preferences and bespoke project requirements.

To adhere strictly to the SiteSpec Constitution ("The Specification Is The Product", "Single Source Of Truth", "Framework-Agnostic Design", "Deterministic Generation", "Human Review Before Generation"), all accelerators operate exclusively at the planning and specification boundary, culminating in canonical SiteSpec blueprints.

---

### Research Item 1: Accelerator Domain Boundaries & Core Contract Model

- **Decision**: Define accelerators with 4 distinct guidance dimensions plus rules and metadata:
  1. `DiscoveryGuidance`: Structured stakeholder questionnaires, business goals, KPI targets, and value propositions.
  2. `ArchitectureGuidance`: Recommended sitemap hierarchy, page blueprints, section compositions, and route parameters.
  3. `ContentGuidance`: Recommended content entities, field definitions, taxonomies, and cross-entity relationships.
  4. `DesignGuidance`: Design traits, color harmony archetypes, typography pairings, spacing, and elevation tokens.
  5. `Rules`: Composition constraints, dependencies, mutual exclusions, and validation criteria.
- **Rationale**: Modular guidance dimensions allow an accelerator to either provide a complete turnkey industry baseline or serve as a specialized modular template (e.g. an "Online Booking Flow" or "Multi-Location Architecture" template) that can be mixed and matched.
- **Alternatives Considered**: 
  - *Monolithic Blueprint Cloning*: Storing complete pre-baked SiteSpec JSON files. Rejected because monolithic clones are inflexible, brittle to meta-schema version changes, cannot easily be partially composed, and conceal the reasoning behind specific planning recommendations.

---

### Research Item 2: Composition & Merge Engine Strategy

- **Decision**: Implement a 3-layer deterministic composition engine:
  $$\text{Target Blueprint} = \text{Compose}(\text{Base Accelerators}, \text{Company Preferences}, \text{Project Overrides})$$
  - Layer 1 (Base): One or more Industry Accelerators providing recommended structures.
  - Layer 2 (Preferences): Organization/company-level profile data (brand identity, service lines, locations, audience).
  - Layer 3 (Overrides): Project-specific overrides and bespoke additions.
- **Resolution Strategy**:
  - Sets/Lists (Pages, Entities, Journeys): Merged by canonical ID/slug. If duplicate slug appears, the higher layer overrides or deeply merges fields.
  - Design Tokens: Layered override cascade (Base Design Trait $\to$ Company Palette $\to$ Project Overrides).
  - Audit Provenance: Every generated node in the resulting blueprint retains metadata annotating its origin (`sourceAcceleratorId`, `sourceVersion`, `composedAt`).
- **Rationale**: Ensures deterministic, reproducible merges while providing full transparency into which accelerator or input was responsible for each section, entity, or token.
- **Alternatives Considered**: 
  - *Heuristic / LLM-based Merging*: Rejected under Constitutional Principle VI (Deterministic Generation Over AI Code Generation). Composition must be completely reproducible and mathematically deterministic.

---

### Research Item 3: Registry, Versioning & Storage

- **Decision**: Build `AcceleratorRegistry` supporting semantic versioning (`MAJOR.MINOR.PATCH`), multi-tier namespace scopes (`core:`, `org:`, `private:`), and dual backend support:
  1. `FileSystemRegistryBackend`: Discovers local accelerators stored in workspace directories (e.g., `accelerators/` or `.sitespec/accelerators/`) or packaged node modules.
  2. `MemoryRegistryBackend`: For high-speed test suites, CLI dry-runs, and in-memory caches.
  - Forward compatibility for remote/marketplace distribution is maintained via an abstract `RegistryBackend` contract.
- **Validation**: Every accelerator registered must pass `accelerator-validation` (Zod schemas for syntactic structure, referential validation across page routes and content relationships).
- **Rationale**: File-system and memory registry backends enable instantaneous local discovery, full offline capability (Constitutional Principle IX/XII), and zero external SaaS dependencies.

---

### Research Item 4: Recommendation Engine Design

- **Decision**: Implement a deterministic weighted scoring engine based on multi-factor cosine/vector matching across:
  - Industry keywords & taxonomy matches (Weight: 40%)
  - Target business model & audience overlap (B2B, B2C, eCommerce, Practice, SaaS) (Weight: 30%)
  - Business goals & conversion objectives (Lead gen, Appointment booking, Self-service) (Weight: 30%)
- **Output**: Returns an array of `AcceleratorRecommendation` objects with:
  - `acceleratorId`
  - `confidence` score (0.00 to 1.00)
  - `reasons` (explainable match rationale, e.g. "Matched industry: veterinary", "Matched primary goal: online appointments")
  - `expectedBenefits`
- **Rationale**: Provides instant, explainable, zero-network recommendations that run offline in milliseconds. Can optionally be augmented by AI discovery in upstream workflows without compromising offline determinism.

---

### Research Item 5: Governance, Diffing & Review Workflows

- **Decision**: Integrate accelerator applications directly into SiteSpec's existing `review-workflow`, `blueprint-diff`, and `audit-trail` packages:
  - When an accelerator is applied, the system generates an `AcceleratorApplication` manifest detailing recommended additions, modifications, and impact summaries.
  - Changes are staged as a review cycle requiring human approval before finalization into canonical SiteSpec.
  - When an upstream accelerator in the registry is updated, the diff engine computes a non-destructive upgrade diff showing what new recommendations or patterns are available.
- **Rationale**: Upholds Constitutional Principle VII ("Human Review Before Generation") and Principle XIV ("Automation With Human Oversight"). Accelerators guide and propose; humans inspect and authorize.

