# Technical Research & Architectural Decisions: Marketplace & Knowledge Exchange v1

**Feature**: Marketplace & Knowledge Exchange v1
**Directory**: `specs/011-marketplace-knowledge-exchange-v1`
**Status**: Completed

## 1. Context & Architectural Challenge

SiteSpec has established a comprehensive Specification Operating System, including blueprint visualization, diffing, AI refinement, review and approval workflows, audit trails, and industry accelerators. 

However, moving from isolated project-level or organization-level accelerators to a **Governed Marketplace and Knowledge Exchange** introduces a critical architectural challenge:
> **The distinction between a "Template Store" vs. a "Governed Knowledge Ecosystem".**
> A template store naively copies static files or implementation code. A governed knowledge ecosystem distributes validated, high-integrity planning intelligence (specification-layer contracts, models, tokens, and architectures) that natively participate in governance, approval workflows, version tracking, lineage tracking, and deterministic diffs.

## 2. Research Dimensions & Decisions

### Decision 1: Asset Packaging & Specification-First Purity
- **Decision**: Marketplace assets MUST encapsulate specification-layer artifacts only (blueprints, content models, design systems, reference sitespecs, industry accelerators). They MUST NOT distribute raw implementation files (e.g. React/Astro source files or PHP templates).
- **Rationale**: Preserves Constitution Principle I ("The Specification Is The Product") and Principle IV & V (Framework- & CMS-Agnostic Design). When a consumer installs an asset, the SiteSpec generator stack remains the sole deterministic engine generating target code.
- **Alternatives Considered**:
  - *Full-stack bundle (Spec + Starter Code)*: Rejected because shipping code leads to dual sources of truth, stack lock-in, and code drift.

### Decision 2: Multi-Tenant Scoping & Library Isolation
- **Decision**: Implement a three-tiered library architecture:
  1. `Global Marketplace`: Publicly discoverable, verified assets.
  2. `Organization Library`: Private to an enterprise or agency organization.
  3. `Team Workspace Library`: Scoped to a specific project workgroup or squad.
- **Rationale**: Enterprise customers and agencies require internal IP protection and custom compliance standards before sharing or promoting assets to a public catalog.
- **Alternatives Considered**:
  - *Public-only catalog*: Incompatible with agency business models and enterprise IP constraints.

### Decision 3: Deterministic Lineage Tracking (DAG-based)
- **Decision**: Model asset ancestry as an immutable Directed Acyclic Graph (DAG) with explicit node types: `Original` → `Fork` → `Variant`.
- **Rationale**: When an upstream accelerator evolves (e.g., healthcare compliance changes), downstream organization variants must be able to compute three-way structural diffs against the upstream origin and apply upstream updates without clobbering local modifications.
- **Alternatives Considered**:
  - *Flat cloning with no lineage*: Breaks future maintainability and creates unmanaged copies.

### Decision 4: Governance-Gated Ingestion Pipeline
- **Decision**: Marketplace assets cannot enter the `Published` state without passing automated structural schema validation, compatibility matrix checks, and governance review approvals.
- **Rationale**: Prevents broken, unvetted, or malicious assets from degrading consumer project workspaces.
- **Alternatives Considered**:
  - *Post-publish flagging*: Fails the enterprise trust and quality bar.

### Decision 5: Recommendation Affinity Scoring
- **Decision**: Implement a multi-factor recommendation engine combining Industry vertical matching, business goal weights, project archetype alignment, and asset quality metrics.
- **Rationale**: Enables guided project creation where the platform recommends complementary assets (e.g., matching a SaaS subscription content model with a clean B2B design system).

## 3. Package Structure Design

The architecture introduces 10 focused packages:
1. `marketplace-core`: Base entity models, enums, interfaces, and packaging format.
2. `marketplace-registry`: Storage, query, indexing, and multi-tenant scoping.
3. `marketplace-discovery`: Search, faceted filtering, tags, and detail inspection.
4. `marketplace-validation`: Structural schema, governance compliance, and compatibility checks.
5. `marketplace-publishing`: Submission, lifecycle state machine (Draft → Review → Approved → Published → Deprecated).
6. `marketplace-governance`: Integration with review workflows, approval engine, and audit trails.
7. `accelerator-distribution`: Installation, version updates, uninstallation, and dependency injection into projects.
8. `asset-lineage`: Ancestry tracking, fork mechanics, upstream diffing, and variant tree resolution.
9. `organization-libraries`: Tenancy boundaries, permission rules, and workspace catalog management.
10. `marketplace-recommendation`: Context-driven affinity scoring and asset suggestions.

