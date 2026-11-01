# Feature Specification: Blueprint Diff Viewer v1

**Feature Branch**: `blueprint-diff-viewer-v1`  
**Created**: 2026-11-01  
**Status**: Draft  
**Input**: User description: Blueprint Diff Viewer v1 - compare two versions of planning artefacts (Business Profile, Architecture, Content Model, Design System, SiteSpec) to answer "What changed, why did it change, and what are the consequences?" with semantic change classification, impact analysis, version timeline navigation, validation before/after comparison, and change summaries.

---

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Semantic Diff Engine & Change Classification (Priority: P1)

As a specification reviewer or architect, I want to compare two versions of any planning artefact (or full SiteSpec) using a reusable semantic diff engine, so that changes are accurately classified (Added, Removed, Modified, Moved, Renamed) rather than shown as raw line diffs.

**Why this priority**:
Raw diffs fail to capture structural and semantic shifts in specifications. Semantic classification is the cornerstone for all specialised visualizers, impact analyses, and human-readable summaries.

**Independent Test**:
Provide Blueprint A and Blueprint B (or sub-blueprints). The Diff Engine produces a deterministic `ChangeSet` containing exact classifications, paths, old/new values, and semantic entity/token/page associations.

**Acceptance Scenarios**:
1. **Given** two Architecture Blueprints where a page is renamed from "Services" to "Solutions", **When** diffed, **Then** the change is classified as `RENAMED` with `oldValue="Services"` and `newValue="Solutions"`, not as an unrelated deletion and insertion.
2. **Given** a Content Model where a field `LinkedInURL` is added and `TwitterHandle` is deleted, **When** diffed, **Then** `LinkedInURL` is marked as `ADDED` and `TwitterHandle` as `REMOVED` under the respective entity.
3. **Given** identical inputs, **When** diffed multiple times, **Then** the change set output is strictly deterministic.

---

### User Story 2 - Downstream Impact Analysis Engine (Priority: P1)

As an engineer or technical lead, I want to see downstream architectural and generator impacts resulting from changes (e.g. ACF adapter, WPGraphQL schema, Astro static templates, navigation hierarchy), so that consequences are fully understood before approving revisions.

**Why this priority**:
A change in a specification is meaningless without understanding its blast radius. Downstream impact analysis directly enforces the principle "Changes must be understandable before implementation".

**Independent Test**:
Given a Content Model change adding or modifying a field/entity, the Impact Analysis Engine identifies impacted targets (e.g., ACF Field Group update needed, WPGraphQL query change needed, Astro page template impacted).

**Acceptance Scenarios**:
1. **Given** an entity modification in Content Model, **When** analyzed for impact, **Then** downstream effects on ACF, WPGraphQL, and Astro generation are reported with severity and component targets.
2. **Given** a page hierarchy move in Architecture Blueprint, **When** analyzed, **Then** navigation structure impact and route/URL changes are flagged.

---

### User Story 3 - Visual Diff Viewers for Blueprints & SiteSpec (Priority: P2)

As a stakeholder, product manager, or designer, I want visual diff views for Architecture, Content Model, Design System, Business Profile, and full SiteSpec, so that I can visually inspect additions, removals, modifications, and token shifts.

**Why this priority**:
Visual diffing bridges technical and non-technical stakeholders, allowing visual inspection of page trees, entity-relationship graphs, design token swatches, and navigation journeys.

**Independent Test**:
Render HTML/Terminal views comparing revision A and B across each blueprint type (Tree Diff for Architecture/Navigation, Graph/Field Diff for Content Model, Token/Style Diff for Design System, Full Spec Review for SiteSpec).

**Acceptance Scenarios**:
1. **Given** two Design System blueprints where primary color changed `#004AAD` → `#005BFF`, **When** viewed in Design System Diff Viewer, **Then** the old and new color swatches/values are visually contrasted.
2. **Given** two SiteSpecs, **When** opened in SiteSpec Diff Viewer, **Then** users can toggle between summary, visual diffs, impact breakdown, and validation comparisons.

---

### User Story 4 - Version Timeline & Change Summary Generator (Priority: P2)

As an auditor or project reviewer, I want to navigate across a timeline of historical versions (v1, v2, v3...) and read human-readable executive summaries of changes and before/after validation statuses, so that I can audit evolution quickly.

**Why this priority**:
Reviewers need high-level summaries and audit trails over time to approve specifications without having to inspect every single attribute manually.

**Independent Test**:
Given multiple stored revisions, the version timeline loads any pair of versions, generates a bulleted summary ("Added: 2 pages, Modified: 1 entity..."), and compares validation health (e.g. Warnings fixed, new issues).

**Acceptance Scenarios**:
1. **Given** versions v1, v2, v3, **When** the timeline is viewed, **Then** the user can select any two versions to compare.
2. **Given** a change set, **When** the Change Summary Generator runs, **Then** it generates clean markdown/text highlighting additions, modifications, removals, and validation delta.

---

### User Story 5 - CLI & Integrated Tooling Experience (Priority: P3)

As a CLI user, I want `sitespec diff` and `sitespec history` commands to inspect diffs in terminal or open the interactive diff viewer web UI, so that diff inspection fits into standard developer and CI workflows.

**Why this priority**:
Enables command-line automation, Git hook checks, and seamless visualizer integration for end users.

**Independent Test**:
Run `sitespec diff <file-v1> <file-v2>` or `sitespec diff --ui` to trigger visual comparisons and verify exit codes and output formatting.

**Acceptance Scenarios**:
1. **Given** two blueprint or spec files, **When** running `sitespec diff blueprint-v1.json blueprint-v2.json`, **Then** the terminal outputs a formatted semantic change summary and impact assessment.
2. **Given** the `--ui` or `--visual` flag, **When** executed, **Then** the interactive Diff Viewer is served or exported as an HTML report.

---

## Requirements *(mandatory)*

### Functional Requirements

1. **Diff Engine Core (`packages/diff-engine`)**:
   - Provide deep structural comparison and semantic entity tracking.
   - Support comparison of: Business Profile, Architecture Blueprint, Content Model, Design System Blueprint, and complete SiteSpec.
   - Detect matching entities by ID, slug, or name heuristic to distinguish between renames/moves versus delete-and-create.

2. **Change Classification (`packages/change-analysis`)**:
   - Classify all atomic changes as: `ADDED`, `REMOVED`, `MODIFIED`, `MOVED`, or `RENAMED`.
   - Provide metadata on category (e.g., `PAGE`, `NAVIGATION`, `JOURNEY`, `ENTITY`, `FIELD`, `RELATIONSHIP`, `TOKEN`, `COMPONENT_GUIDE`, `BUSINESS_OBJECTIVE`).
   - Compute human-readable change summaries grouped by category and classification.

3. **Impact Analysis (`packages/impact-analysis`)**:
   - Map semantic changes to downstream implications:
     - Content Model changes -> ACF field configuration, WPGraphQL schema queries, Astro data fetching.
     - Architecture/Page changes -> Navigation menus, route schemas, SEO breadcrumbs, Astro pages.
     - Design Token changes -> Global CSS variables, component styling, contrast compliance.
   - Assign impact severity (`CRITICAL`, `MAJOR`, `MINOR`, `INFO`).

4. **Version History & Timeline (`packages/version-history`)**:
   - Manage historical revisions and version snapshots.
   - Support linear and tagged revision timelines.
   - Calculate before/after validation state (rule violations, schema validation warnings, resolved issues).

5. **Blueprint Diff Viewers (`packages/blueprint-diff`)**:
   - Architecture Diff Viewer: page tree additions/removals, navigation hierarchy deltas, journey step changes.
   - Content Model Diff Viewer: entity schemas, field additions/removals/type changes, relationship cardinality deltas.
   - Design System Diff Viewer: token changes (colors, typography, spacing), component guidance revisions.
   - SiteSpec Diff Viewer: comprehensive tabbed/unified view integrating all blueprints, validation deltas, impact lists, and change summaries.

6. **Validation Delta Tracking**:
   - Run validator against Version A and Version B.
   - Compute `validationDelta`: new errors, resolved errors, persistent errors.

7. **CLI Integration**:
   - Subcommand `sitespec diff [fileA] [fileB]` with flags for output formats (`--summary`, `--json`, `--impact`, `--html`).
   - Integrated into CLI orchestration and review workflows.

---

### Non-Functional Requirements

- **Determinism**: Given Blueprint A and Blueprint B, the computed `ChangeSet` and `ImpactReport` MUST always be identical.
- **Performance**: Capable of diffing large SiteSpecs (>50 pages, >100 entities) in under 200ms.
- **Modularity**: Clean monorepo package architecture following existing SiteSpec conventions (`packages/diff-engine`, `packages/change-analysis`, `packages/impact-analysis`, `packages/version-history`, `packages/blueprint-diff`).
- **Zero In-Place Mutation**: Diff operations must be pure functions with immutable inputs.
- **Non-Goals (v1)**: No merge conflict resolution, no 3-way merging, no live collaborative editing, no direct in-viewer blueprint editing.

---

## Edge Cases

- Empty blueprint compared against fully populated blueprint (all items marked `ADDED` or `REMOVED`).
- Renamed item with simultaneous property modifications (correctly labeled `RENAMED` with modified properties noted).
- Entity reordered within a list without structural modification (detected as reordering or preserved without false positive modification).
- Invalid or malformed blueprint versions (gracefully handled with descriptive validation errors).
- Cross-references pointing to deleted entities or pages (flagged as `CRITICAL` breaking impact).

---

## Success Criteria

1. Users can compare any two revisions of Business Profiles, Architecture, Content Model, Design System, or full SiteSpec.
2. Changes are classified semantically into `ADDED`, `REMOVED`, `MODIFIED`, `MOVED`, `RENAMED`.
3. Downstream impacts (ACF, WPGraphQL, Astro, Navigation) are accurately projected.
4. Validation state before and after comparison reveals whether changes fixed or introduced issues.
5. Reusable across CLI, static HTML reports, and integrated into Blueprint Visualizer.

