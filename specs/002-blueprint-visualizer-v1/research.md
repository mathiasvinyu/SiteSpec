# Phase 0: Research & Technical Decisions — Blueprint Visualizer v1

**Feature**: Blueprint Visualizer v1  
**Directory**: `specs/002-blueprint-visualizer-v1`  
**Date**: 2026-11-01  

---

## 1. Technical Context & Clarifications

### Research Item 1: Visual Rendering Architecture for Complex Hierarchies and Graph Relationships
- **Question / Unknown**: How should the visualizer render interactive sitemaps, entity-relationship diagrams, and lineage traces in modern browsers while supporting large scale (up to 500 pages, 100 entities) and preserving zero external runtime service dependencies?
- **Decision**: 
  - Leverage an isomorphic HTML/SVG + Canvas rendering engine implemented in TypeScript with zero external server or cloud dependencies.
  - Implement a dedicated **Tree Layout Engine** (reingold-tilford inspired hierarchical coordinate projection) for sitemaps and navigation trees.
  - Implement a lightweight, deterministic **Force/Layered Graph Layout Engine** (Sugiyama-style DAG layout for directional user journeys and traceability lineage; layered orthogonal layout for Content Model entity relationships).
  - Embed or emit stand-alone, interactive HTML/CSS/SVG bundles from the CLI / preview server (analogous to `src/preview/server.ts`) capable of opening directly in any browser without requiring node runtime or cloud hosting once generated.
- **Rationale**:
  - The SiteSpec constitution strictly forbids vendor lock-in, unnecessary server requirements, and implicit behaviour.
  - Generating static, self-contained SVG/HTML visualizations ensures blueprints can be audited, archived, and reviewed offline or within CI/CD pipelines.
- **Alternatives Considered**:
  - *Heavy client framework runtime (e.g. Next.js app or full React/Vite dev server)*: Rejected for core visualizer package because visual exploration must be easily distributable as static preview bundles via CLI, CI, or local preview server without needing an active Node build step for every review.
  - *Third-party cloud graphing services (e.g., Mermaid.live, PlantUML server)*: Rejected due to privacy, compliance, and offline availability requirements in the constitution.

---

### Research Item 2: Package Structure and Monorepo Integration
- **Question / Unknown**: How should the deliverables specified in the feature request (`packages/blueprint-visualizer`, `packages/visualization-core`, `packages/tree-renderer`, `packages/graph-renderer`, `packages/sitespec-explorer`) be structured within the existing monorepo?
- **Decision**:
  - Establish a modular package hierarchy under `packages/`:
    1. `packages/visualization-core`: Core data structures, abstract graph/tree models, viewport/transform math, styling contracts, and view state interfaces.
    2. `packages/tree-renderer`: Hierarchical tree layout calculations and SVG/HTML renderers (sitemap, navigation trees).
    3. `packages/graph-renderer`: Directed acyclic graph (DAG) and relational entity-relationship layout calculations and SVG/HTML renderers (user journeys, content models, lineage).
    4. `packages/sitespec-explorer`: High-level domain visualizers binding to upstream blueprints (Business Profile viewer, Architecture viewer, User Journey viewer, Content Model viewer, Design System viewer, SiteSpec section explorer, and Traceability viewer).
    5. `packages/blueprint-visualizer`: The unified public orchestrator, CLI integration adapter, and self-contained HTML/web application bundler that pulls all modules together into review and approval workflows.
- **Rationale**:
  - Clear separation of concerns (Constitution Principle XI).
  - Allows standalone headless testing of layout engines (`visualization-core`, `tree-renderer`, `graph-renderer`) independently of domain-specific blueprint models.
- **Alternatives Considered**:
  - *Single monolithic `packages/blueprint-visualizer` package*: Simpler initially, but violates the user's specific package architecture requirement and prevents reusability of tree/graph layout engines across other CLI and generator tools.

---

### Research Item 3: Lineage & Traceability Resolution Model
- **Question / Unknown**: How does the visualizer establish deterministic lineage from Business Objectives down to SiteSpec Sections when upstream blueprints are generated sequentially?
- **Decision**:
  - Define a canonical `TraceabilityGraph` in `packages/visualization-core` that indexes:
    - `BusinessGoal.id` / `BusinessAudience.id`
    - `ArchitecturePage.id` / `Route.path` (with `derivedFrom.goalIds`)
    - `ContentEntity.id` (with `referencedByPages`)
    - `SiteSpec.pages[].sections[].id` (with `origin.blueprint`, `origin.ruleId`)
  - When upstream blueprints carry explicit foreign keys/tags, the engine maps them directly. When legacy or partial blueprints lack explicit tags, the engine uses referential key matching (page slug to route path, entity name to page content schema) and marks confidence scores or highlights unlinked/orphaned nodes as defined in spec edge cases.
- **Rationale**:
  - Fulfills the governance and audit requirements of Story 3 and Story 5.
  - Allows human reviewers to immediately spot unaccounted-for sections or unaddressed business goals.
- **Alternatives Considered**:
  - *Heuristic NLP text matching*: Rejected because deterministic governance demands exact identifier or referential mapping (Constitution Principle VI & XV).

---

### Research Item 4: Validation & Approval State Model
- **Question / Unknown**: How should the visualizer reflect blueprint status and capture human approval without mutating the underlying canonical specification?
- **Decision**:
  - The visualizer calculates a live `ValidationReport` from the loaded blueprints:
    - Checks syntactic validity (Zod schema).
    - Checks referential completeness (unresolved page links, missing entity references).
    - Checks governance milestones (Business Profile complete, Architecture complete, Content Model complete, Design System complete, SiteSpec ready).
  - The review/approval workflow provides an interactive approval checklist. Upon approval, it outputs an auditable `approval-manifest.json` signature artifact (recording approver timestamp, blueprint content hash, and completeness checklist status) that downstream generator commands can ingest as a gate check.
- **Rationale**:
  - Satisfies Constitution Principle VII ("Human Review Before Generation") and Principle III ("Single Source Of Truth").
  - The visualizer remains strictly read-only regarding specification files; approval state is recorded as an external governance attestation.
- **Alternatives Considered**:
  - *Writing approval metadata directly into the YAML specification*: Rejected for v1 because the specification should not be mutated by review tools; approval attestations should remain independent governance artifacts.

---

## 2. Summary of Research Decisions
- **Rendering Engine**: Pure TypeScript SVG/Canvas layout math + standalone interactive HTML bundle.
- **Package Architecture**: 5 dedicated packages (`visualization-core`, `tree-renderer`, `graph-renderer`, `sitespec-explorer`, `blueprint-visualizer`).
- **Traceability**: Multi-layer directed graph connecting Business Goals → Pages → Entities → SiteSpec Sections.
- **Governance**: Multi-stage validation report + exportable `approval-manifest.json` gate artifact.

