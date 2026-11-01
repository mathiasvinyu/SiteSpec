# Phase 0 Research: Blueprint Diff Viewer v1

## 1. Problem Space & Context

SiteSpec is a specification-first website generation platform. The Blueprint Visualizer answers *"What do I have?"* while the Blueprint Diff Viewer answers *"What changed, why did it change, and what are the consequences?"*.

Raw line or unified diffs (like `git diff`) fail on planning artefacts because:
1. Reordering JSON/YAML properties or array elements creates false positives.
2. Renaming a key or slug appears as a simultaneous deletion and creation, breaking identity continuity.
3. Hierarchical page moves (e.g., nesting `/careers` under `/company`) appear as disjoint lines.
4. Raw diffs provide zero awareness of downstream domain consequences (e.g., adding an entity requires new ACF field groups, WPGraphQL queries, and Astro templates).

## 2. Research Questions & Design Decisions

### D-1: Diff Algorithm Selection
- **Explored**: Standard Myers diff, JSON-Patch (RFC 6902), Abstract Syntax Tree (AST) matching, and Domain-Specific Semantic Entity Diffing.
- **Decision**: Domain-Specific Semantic Entity Diffing with fallback to deep object structural diffing.
  - Entities, pages, tokens, and navigation items are identified by canonical identifiers: `id`, `slug`, or `name`.
  - When comparing lists of items, the engine pairs items first by primary key (`id`/`slug`), then checks similarity heuristics for renames/moves before declaring added/removed.
  - Generates atomic `SemanticChange` records: `ADDED`, `REMOVED`, `MODIFIED`, `MOVED`, `RENAMED`.

### D-2: Impact Analysis Architecture
- **Decision**: Decouple impact analysis into a dedicated package (`@sitespec/impact-analysis`).
  - Rule-based downstream propagation graph.
  - When a `SemanticChange` occurs, domain rules evaluate affected downstream targets:
    - Content Model Entity/Field change -> ACF Field Groups, WPGraphQL Schemas, Astro Data Fetchers.
    - Architecture Page/Route change -> Astro Page Routes, Navigation Menus, Breadcrumbs, Sitemap.
    - Design Token change -> Global CSS variables, Component styling, Accessibility/Contrast checks.
    - Business Objective change -> Traceability links, Architecture alignment, Content alignment.
  - Each impact item includes: target component, adapter affected, severity (`CRITICAL`, `MAJOR`, `MINOR`, `INFO`), description, and recommended action.

### D-3: Traceability & Blueprint Visualizer Integration
- **Decision**: Reusable in both headless CLI and browser visualizer.
  - Produce a structured `DiffReport` (JSON serializable) that includes:
    1. High-level Executive Summary (human-readable stats & bullet points).
    2. Change Sets categorized by blueprint (Business, Architecture, Content, Design, SiteSpec).
    3. Impact Assessment matrix.
    4. Validation Delta (resolved warnings, new issues).
    5. Version Metadata & Timeline.
  - The `@sitespec/blueprint-diff` package will provide both HTML visual rendering components and terminal formatting.

### D-4: Version History & Snapshotting
- **Decision**: File-based and Git-aware version history service (`@sitespec/version-history`).
  - Able to read version snapshots from:
    1. Explicit files: `sitespec diff v1.json v2.json`
    2. Git revisions: `sitespec diff HEAD~1 HEAD` or `sitespec diff --branch main`
    3. Stored specification revision directories (`.sitespec/versions/` or `revisions/`).
  - Strict immutability and non-destructive inspection.

### D-5: Monorepo Package Partitioning
- **Decision**: Conform strictly to the requested package architecture:
  - `packages/diff-engine`: Core structural comparison and semantic entity tracking.
  - `packages/change-analysis`: Change classification (`ADDED`, `REMOVED`, `MODIFIED`, `MOVED`, `RENAMED`) and human-readable summary generation.
  - `packages/impact-analysis`: Downstream blast-radius evaluation for ACF, WPGraphQL, Astro, and Navigation.
  - `packages/version-history`: Version resolution, timeline management, and validation delta calculation.
  - `packages/blueprint-diff`: Blueprint-specific visual diff viewers (Architecture, Content, Design, SiteSpec), CLI command integration, and standalone HTML report generator.

