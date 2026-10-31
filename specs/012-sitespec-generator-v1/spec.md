# Feature Specification: SiteSpec Generator v1

**Feature Branch**: `sitespec-generator-v1`

**Created**: 2026-10-31

**Status**: Draft

**Input**: User description: "Create a specification for SiteSpec Generator v1. The platform follows a specification-first architecture. The constitution establishes: The Specification Is The Product; SiteSpec is the canonical source of truth; All generators consume approved specifications; Human approval is required before implementation; Planning artefacts feed SiteSpec generation; SiteSpec remains the authoritative source for all downstream systems. Existing upstream capabilities: Business Discovery Engine, Information Architecture Engine, Content Model Engine, Design System Engine. Upstream planning artefacts: Business Profile, Architecture Blueprint, Content Model Blueprint, Design System Blueprint. Existing downstream capabilities: SiteSpec v1, SiteSpec Validation Engine, Astro Generator, WordPress Adapter, ACF Adapter, WPGraphQL Adapter, Build & Deployment Pipeline. Objective: Design and implement SiteSpec Generator v1 to assemble approved planning artefacts into a complete, validated SiteSpec without introducing new planning decisions. Synthesis, mapping, consistency validation, conflict detection/resolution, versioning (draft, candidate, approved), and review workflow."

---

## 1. Purpose & Role in Platform Architecture

### Platform Architecture Context

The platform follows a strict five-layer unidirectional architecture:
`Intent & Discovery (AI) → Canonical Specification (Source of Truth) → Validated Intermediate Representation (IR) → Deterministic Target Adapters → Deployed Artefacts`.

Upstream of SiteSpec generation, four autonomous planning engines capture business intent and domain blueprints:
1. **Business Discovery Engine** (`packages/business-discovery`): Produces the `Business Profile`.
2. **Information Architecture Engine** (`packages/information-architecture`): Produces the `Architecture Blueprint`.
3. **Content Model Engine** (`packages/content-model`): Produces the `Content Model Blueprint`.
4. **Design System Engine** (`packages/design-system`): Produces the `Design System Blueprint`.

**SiteSpec Generator v1** occupies the critical synthesis boundary of the platform. It takes these four independently authored and approved planning blueprints and deterministically aggregates, normalizes, validates, and synthesizes them into a unified, canonical **SiteSpec v1** document.

```
Upstream Planning Blueprints:
[ Business Profile ] + [ Architecture Blueprint ] + [ Content Model Blueprint ] + [ Design System Blueprint ]
                                        │
                                        ▼
                   ┌──────────────────────────────────────────┐
                   │        SiteSpec Generator v1             │
                   │  (Assembly, Mapping, Cross-Validation,   │
                   │   Conflict Detection & Version Review)   │
                   └──────────────────────────────────────────┘
                                        │
                                        ▼
                           Canonical SiteSpec v1
                       (Draft → Candidate → Approved)
                                        │
                    ┌───────────────────┴───────────────────┐
                    ▼                                       ▼
       [ SiteSpec Validation Engine ]          [ Target Adapters / Compilers ]
    (Syntactic & Semantic Verification)      (Astro, WordPress, ACF, WPGraphQL)
```

### Core Constitutional Tenets Addressed

1. **The Specification Is The Product (Constitution Section 3 & Core Principle I)**: SiteSpec is the durable, authoritative source of truth. The SiteSpec Generator ensures that all multi-disciplinary upstream decisions are solidified into this canonical document rather than fragmented across partial blueprints.
2. **Deterministic Generation Over AI Code Generation (Core Principle VI)**: The generator is a deterministic synthesis compiler. It does NOT invent business decisions, alter content schemas, or introduce creative assumptions. Every field in the generated SiteSpec traces back to approved blueprints.
3. **Human Review Before Generation (Core Principle VII & Core Principle XIV)**: The generator manages the governance lifecycle (`draft` → `candidate` → `approved`). No downstream code generator or infrastructure deployment is permitted to run until a human approves the synthesized SiteSpec candidate.
4. **Separation of Concerns (Core Principle XI)**: Generator separates assembly (`packages/sitespec-assembly`) from orchestration and CLI/service orchestration (`packages/sitespec-generator`), maintaining strict boundaries between upstream planning representations and canonical SiteSpec schemas.

---

## 2. Scope & Boundaries

### In Scope for Version 1
- **Artefact Aggregation**: Ingesting and validating the 4 upstream planning blueprints (`BusinessProfile`, `ArchitectureBlueprint`, `ContentModelBlueprint`, `DesignSystemBlueprint`).
- **Mapping Strategy**: Deterministic mapping rules transforming planning models into the canonical SiteSpec v1 structure:
  - `BusinessProfile` → SiteSpec `business` section and metadata
  - `ArchitectureBlueprint` → SiteSpec `pages`, `navigation`, and user `journeys`
  - `ContentModelBlueprint` → SiteSpec `contentModel` (`entities`, `fields`, `relationships`, taxonomies)
  - `DesignSystemBlueprint` → SiteSpec `designTokens` (color palette, typography, spacing, elevation) and design rules
- **Consistency Validation**: Pre-synthesis cross-blueprint checks verifying referential integrity (e.g., page component bindings reference valid content entities, navigation targets exist in sitemap, token references resolve).
- **Conflict Detection & Resolution**: Identifying duplicate identifiers, naming collisions, and conflicting requirements across blueprints, providing actionable diagnostic reports with deterministic remediation options.
- **SiteSpec Versioning & Status Lifecycle**: Transitioning generated SiteSpec through `draft`, `candidate`, and `approved` states, including content-addressed cryptographic hashing (`contentHash`) and metadata tracking.
- **Review & Inspection Workflow**: Generating human-readable synthesis summaries, blueprint-to-spec provenance diffs, and validation diagnostic outputs to empower stakeholders to inspect and sign off before downstream generation.
- **Architectural Packages**: Implementation of `packages/sitespec-assembly` (pure functional mapping and aggregation rules) and `packages/sitespec-generator` (generator orchestration, pipeline services, and CLI interface).

### Out of Scope (Non-Goals)
- **Direct Code / Markup Emission**: No generation of Astro templates, HTML, CSS, React components, PHP scripts, or WordPress configuration (handled downstream by `packages/astro-generator`, `packages/wordpress-adapter`, etc.).
- **Content Writing & Copywriting**: No creative text generation or copywriting (handled upstream by Discovery or Content engines).
- **Design Rendering & Styling Execution**: No CSS compilation or web rendering (handled downstream).
- **Inventing Planning Decisions**: The generator MUST NOT make creative choices or introduce new data models not present in upstream inputs.

---

## Clarifications & Design Decisions

### Session 2026-10-31
- **Q: How should blueprint references be mapped if an Architecture Blueprint page references a content entity or component type not found in the Content Model Blueprint?**
  - **Decision**: Strict validation failure. Cross-blueprint validation MUST report an unresolved reference error with clear source paths. The generator will not synthesize a candidate SiteSpec until all cross-references resolve cleanly or are resolved via explicit conflict-resolution configuration.
- **Q: How does the generator handle versioning across the three states (`draft`, `candidate`, `approved`)?**
  - **Decision**: State transitions are immutable. The generator outputs a `draft` or `candidate` SiteSpec. Once human review confirms the candidate with zero validation errors, it transitions to `approved`. Approved specifications receive a cryptographic sha256 checksum (`contentHash`) and are locked against further mutation.
- **Q: How are default or missing optional fields synthesized?**
  - **Decision**: Explicit canonical defaults defined in the SiteSpec v1 meta-schema are applied deterministically. No dynamic AI guessing is permitted during synthesis. All synthesized defaults are flagged in the synthesis provenance report.

---

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Deterministic Synthesis of Canonical SiteSpec from Approved Blueprints (Priority: P1)

As a solutions architect or platform orchestrator, I want to execute SiteSpec Generator v1 with approved Business, Architecture, Content Model, and Design System blueprints so that a valid, unified, canonical SiteSpec v1 document is deterministically generated without manual data entry.

**Why this priority**: This is the core purpose of SiteSpec Generator v1. It bridges upstream planning engines to the canonical specification that powers all downstream site and CMS generation.

**Independent Test**: Can be fully tested by feeding 4 known valid blueprint fixture files into the generator and verifying that the output SiteSpec v1 JSON passes `SiteSpecValidationEngine` with 0 errors and matches expected structural mappings.

**Acceptance Scenarios**:
1. **Given** 4 approved upstream planning blueprints (`business-profile.json`, `architecture-blueprint.json`, `content-model-blueprint.json`, `design-system-blueprint.json`), **When** the generator executes, **Then** it produces a syntactically valid SiteSpec v1 document containing populated `business`, `pages`, `navigation`, `contentModel`, and `designTokens` sections.
2. **Given** identical input blueprint files and generator configurations, **When** the generator runs multiple times, **Then** it outputs byte-for-byte identical canonical JSON specifications and matching `contentHash` values.
3. **Given** generated output, **When** passed directly to `packages/sitespec-validation`, **Then** it passes all structural and semantic validation rules without errors.

---

### User Story 2 - Pre-Synthesis Cross-Blueprint Consistency Validation & Conflict Detection (Priority: P2)

As a site architect or quality engineer, I want the generator to validate consistency across all four input blueprints before generating the specification so that conflicting definitions, dangling references, or naming collisions are caught immediately with actionable diagnostics.

**Why this priority**: Disconnected planning engines may produce subtle mismatches (e.g., IA sitemap references a "blog-post" entity, but Content Model defines "article"; or Design System defines a color token misspelled in IA layout rules). Catching this before spec generation prevents corrupt or broken downstream code generation.

**Independent Test**: Can be tested by feeding intentionally mismatched blueprints (e.g. unknown entity binding, conflicting slug names, or missing navigation target) and verifying that the generator aborts generation, emits structured error diagnostics, and suggests resolution steps.

**Acceptance Scenarios**:
1. **Given** an Architecture Blueprint with a page section binding entity `service-item` that does not exist in `ContentModelBlueprint`, **When** the generator validates inputs, **Then** it halts generation and outputs a structured diagnostic detailing the exact missing entity, file path, and line/property location.
2. **Given** conflicting naming or slug collisions across pages and entity route templates, **When** the generator runs, **Then** it reports a naming collision conflict report with affected blueprints.
3. **Given** inconsistent token references between Design System Blueprint and component layout rules, **When** validation executes, **Then** the generator lists all unresolvable tokens as blocking errors.

---

### User Story 3 - Candidate Review & Human Approval Lifecycle (Priority: P3)

As a business stakeholder or lead developer, I want to inspect a human-readable review report and provenance diff of the candidate SiteSpec, and explicitly approve it so that it transitions from `candidate` to `approved` status before any downstream compilation begins.

**Why this priority**: Enforces Constitution Core Principle VII ("Human Review Before Generation") and Core Principle XIV ("Automation With Human Oversight"). Guarantees no automated agent can unilaterally push an unreviewed spec into production generation.

**Independent Test**: Can be tested by generating a `candidate` SiteSpec, rendering the inspection summary/provenance report, verifying that downstream compilers refuse to build an unapproved spec, and executing the approval command to produce an immutable `approved` snapshot with hash.

**Acceptance Scenarios**:
1. **Given** a generated SiteSpec in `candidate` status, **When** inspected via CLI or programmatic service, **Then** a provenance summary report is provided showing source blueprint counts, entity mappings, page counts, and validation status.
2. **Given** an unapproved or `candidate` SiteSpec, **When** a downstream generator (e.g., Astro or WordPress) attempts to compile, **Then** compilation is rejected with an `UNAPPROVED_SPECIFICATION` error.
3. **Given** stakeholder review approval, **When** the approve command executes, **Then** the specification status transitions to `approved`, metadata records approval timestamp and reviewer, and the spec snapshot is locked with a sha256 checksum.

---

### User Story 4 - Multi-Scenario Industry Testing & Regression Fixtures (Priority: P4)

As a platform engineer, I want end-to-end integration test suites across multiple industry verticals (e.g., professional services, dental/healthcare, modern SaaS, local trades) so that changes to generator mapping rules do not cause regressions across different website architectures.

**Why this priority**: Guarantees platform stability across diverse industry models, testing deep combinations of hierarchical pages, custom post types, dynamic taxonomies, and design system variations.

**Independent Test**: Can be tested by running the automated test suite over the reference industry blueprint bundles in `tests/fixtures/` and verifying that all synthesized SiteSpecs pass validation and match expected golden snapshot outputs.

**Acceptance Scenarios**:
1. **Given** industry blueprint fixtures for a Corporate Service firm, a Medical Practice, and a SaaS product, **When** the generator processes each fixture set, **Then** each produces a valid, complete SiteSpec specific to that industry's structure.
2. **Given** changes to assembly mapping logic, **When** regression tests run, **Then** any unexpected divergence against golden snapshots is flagged with a semantic diff.

---

### Edge Cases

- **Missing Non-Essential Blueprint Data**: What happens when an optional section (e.g., user journeys in Architecture or secondary taxonomies in Content Model) is empty or omitted?
  *Behavior*: The generator safely populates canonical empty collections or schema-compliant nulls/defaults, emitting an advisory warning rather than halting generation.
- **Circular Entity Relationships**: How does the generator handle mutual foreign key or many-to-many references between content entities?
  *Behavior*: SiteSpec v1 content models decouple entity definitions from directional relationship declarations. The generator maps entities first, then validates and maps relationships independently, avoiding recursion deadlocks.
- **Slug Collision Between Static Pages and Dynamic Collections**: What happens when a static page path (`/services`) clashes with an entity archive route (`/services`)?
  *Behavior*: The cross-blueprint validator detects the exact route collision, flags it as a blocking `ROUTE_COLLISION` error, and identifies the offending page and entity declarations.
- **Partial Blueprint Approval**: What happens if one upstream blueprint is marked `draft` while others are `approved`?
  *Behavior*: The generator refuses candidate generation unless all 4 input blueprints have explicit approved status, unless an explicit `--allow-draft-inputs` flag is provided for development/dry-run workflows.

---

## 3. Requirements *(mandatory)*

### Functional Requirements

#### Artefact Ingestion & Aggregation
- **FR-001**: System MUST ingest and parse four standard upstream blueprints: `BusinessProfile`, `ArchitectureBlueprint`, `ContentModelBlueprint`, and `DesignSystemBlueprint`.
- **FR-002**: System MUST verify the schema validity and version compatibility of each input blueprint prior to assembly.
- **FR-003**: System MUST support ingestion from structured JSON/YAML files, in-memory objects, or platform workspace repository paths.

#### Mapping & Transformation Strategy
- **FR-004**: System MUST map `BusinessProfile` attributes to the SiteSpec `business` object (including company name, industry, mission, target audience, contact details, and locale defaults).
- **FR-005**: System MUST map `ArchitectureBlueprint` structures to SiteSpec `pages`, `navigation` (menus, header, footer), and user `journeys`.
- **FR-006**: System MUST map `ContentModelBlueprint` structures to SiteSpec `contentModel` (including `entities`, `fields`, `relationships`, `taxonomies`, and validation rules).
- **FR-007**: System MUST map `DesignSystemBlueprint` tokens to SiteSpec `designTokens` (colors, typography scales, spacing, border radiuses, shadows, and responsive breakpoints).
- **FR-008**: System MUST preserve source traceability by attaching provenance metadata (source blueprint file, timestamp, source ID) to synthesized top-level sections in the SiteSpec.

#### Consistency Validation & Conflict Detection
- **FR-009**: System MUST perform pre-synthesis referential integrity checks between all input blueprints before emitting a SiteSpec.
- **FR-010**: System MUST verify that all content types bound to page components in the Architecture Blueprint exist in the Content Model Blueprint.
- **FR-011**: System MUST verify that all navigation links and menu hierarchies point to valid page routes or valid external URLs.
- **FR-012**: System MUST detect and report duplicate IDs, conflicting slugs, and reserved route keywords across pages and entity archives.
- **FR-013**: System MUST verify that token references used in component layout rules resolve against the Design System Blueprint tokens.
- **FR-014**: System MUST format all validation and conflict errors as structured diagnostic objects containing severity (`error` vs `warning`), error code, affected blueprints, JSON path, and remediation advice.

#### Conflict Resolution & Review Workflow
- **FR-015**: System MUST provide an interactive or configurable conflict resolution mechanism allowing users to resolve minor non-structural ambiguities (e.g., duplicate label disambiguation) before final candidate synthesis.
- **FR-016**: System MUST generate a human-readable synthesis report summarizing total pages, entities, design tokens, navigation items, and validation status.
- **FR-017**: System MUST generate a detailed provenance breakdown showing which source blueprint contributed each major section of the SiteSpec.

#### Lifecycle & Versioning Management
- **FR-018**: System MUST support the three formal SiteSpec lifecycle statuses: `draft`, `candidate`, and `approved`.
- **FR-019**: System MUST compute a deterministic cryptographic SHA-256 hash (`contentHash`) of the normalized canonical specification upon reaching `candidate` or `approved` status.
- **FR-020**: System MUST enforce that only specifications in `approved` status can be consumed by downstream code generators and target adapters.
- **FR-021**: System MUST provide an `approve` workflow that validates zero remaining errors, records approval metadata (timestamp, approver identity), and locks the specification snapshot against mutation.

#### Generator Architecture & Packaging
- **FR-022**: System MUST provide the core assembly logic as a pure, dependency-light package `packages/sitespec-assembly` containing data models, mapping functions, and cross-validators.
- **FR-023**: System MUST provide orchestration, file I/O, CLI commands, and platform integration services in `packages/sitespec-generator`.
- **FR-024**: System MUST integrate cleanly with existing `packages/sitespec-validation` to guarantee generated specifications pass all official SiteSpec v1 rules.

---

### Key Entities & Data Models

- **BlueprintBundle**:
  - `businessProfile`: Validated instance of `BusinessProfile`
  - `architectureBlueprint`: Validated instance of `ArchitectureBlueprint`
  - `contentModelBlueprint`: Validated instance of `ContentModelBlueprint`
  - `designSystemBlueprint`: Validated instance of `DesignSystemBlueprint`
  - `metadata`: Ingestion timestamps, versions, source paths

- **AssemblyContext**:
  - `bundle`: Reference to the `BlueprintBundle`
  - `options`: Synthesis options (strictness, default locale, ID formatting conventions)
  - `diagnostics`: Collected warnings, validation errors, and conflict notices
  - `provenanceMap`: Mapping table tracking source blueprint origin for every synthesized node

- **SynthesisResult**:
  - `success`: Boolean indicating whether synthesis and validation succeeded
  - `siteSpec`: Resulting `SiteSpec` document (or null if blocking errors occurred)
  - `status`: Lifecycle state (`draft`, `candidate`, `approved`)
  - `contentHash`: Cryptographic SHA-256 hash of canonical specification JSON
  - `diagnostics`: Array of `ValidationDiagnostic` objects
  - `synthesisReport`: Structured summary for stakeholder review

- **ConflictDiagnostic**:
  - `code`: Diagnostic code (e.g., `ERR_DANGLING_ENTITY_REF`, `ERR_ROUTE_COLLISION`)
  - `severity`: `error` | `warning`
  - `message`: Clear, non-technical explanation
  - `sourceBlueprint`: Identifier of the originating blueprint
  - `path`: JSON pointer or path expression to the offending property
  - `suggestedRemediation`: Actionable guidance to fix the issue

---

## 4. Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: 100% of valid upstream blueprint bundles assemble into a complete SiteSpec v1 document without manual code intervention.
- **SC-002**: 100% of synthesized SiteSpec candidate documents pass `packages/sitespec-validation` with zero errors automatically.
- **SC-003**: 100% deterministic repeatability: executing the generator across the same blueprint inputs produces byte-for-byte identical canonical JSON specifications and matching `contentHash` values.
- **SC-004**: Synthesis and validation of a comprehensive 20-page business website blueprint bundle completes in under 1.5 seconds on standard developer hardware.
- **SC-005**: 100% of cross-blueprint reference mismatches (unknown entity references, route collisions, missing design tokens) are detected and reported before SiteSpec generation.
- **SC-006**: Existing downstream generators (`packages/astro-generator`, `packages/wordpress-adapter`, `packages/acf-adapter`, `packages/wpgraphql-adapter`) can consume the resulting approved SiteSpec with zero schema adaptation or preprocessing required.

---

## 5. Assumptions & Dependencies

### Assumptions
- Upstream planning engines (`business-discovery`, `information-architecture`, `content-model`, `design-system`) emit blueprints that comply with their respective platform blueprint schemas.
- Downstream generators already conform to the canonical SiteSpec v1 schema established in `specs/001-define-sitespec-v1`.
- A human stakeholder or platform orchestrator is available to inspect the synthesis report and grant final approval before downstream execution.

### Dependencies
- `packages/sitespec-validation`: Used to validate the finalized SiteSpec document.
- Upstream blueprint schemas:
  - `packages/business-discovery`
  - `packages/information-architecture`
  - `packages/content-model`
  - `packages/design-system`
