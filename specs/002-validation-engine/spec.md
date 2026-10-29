# Feature Specification: SiteSpec Validation Engine v1

**Feature Branch**: `phase-one`

**Created**: 2026-10-28

**Status**: Draft

**Input**: User description: "Create a specification for SiteSpec Validation Engine v1. Design and implement the first validation layer for SiteSpec. The validation engine must verify that a SiteSpec document is structurally valid, internally consistent and suitable for use by downstream generators. The validation engine becomes the gatekeeper between specification creation and specification consumption."

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Gatekeeper for Downstream Generators (Priority: P1)

As a downstream generator (such as Astro frontend generator or WordPress/ACF backend adapter), I need the validation engine to certify that an incoming SiteSpec document meets all syntactic, structural, referential, and consistency invariants, so that generators never fail midway through generation due to invalid, broken, or ambiguous input specifications.

**Why this priority**: Core platform doctrine: "The Specification Is The Product" and "SiteSpec is the canonical source of truth." Generators cannot run reliably without a deterministic, trustworthy gatekeeper that rejects invalid specifications upfront.

**Independent Test**: Can be independently verified by feeding a variety of valid specifications (e.g. `veridian-peak-advisory.sitespec.yaml`) and invalid specifications (missing required fields, malformed types, broken component references, unresolved entity references) into the validator pipeline and verifying that all invalid documents are deterministically rejected with precise diagnostics while valid documents pass.

**Acceptance Scenarios**:

1. **Given** a syntactically and semantically valid SiteSpec document conforming to the v1 schema, **When** evaluated by the validation engine, **Then** the engine outputs a successful result with `valid: true`, zero error diagnostics, and permits execution of downstream generation pipelines.
2. **Given** a SiteSpec document missing mandatory root properties (e.g., `sitespec_version`, `site.name`, `information_architecture`), **When** evaluated by the validation engine, **Then** the engine outputs `valid: false`, halts downstream generation, and returns structured errors identifying the exact path and missing properties.
3. **Given** a SiteSpec document where a page or layout references a component identifier that does not exist in the component registry, **When** evaluated by the validation engine, **Then** the engine reports a `broken-reference` diagnostic error indicating the missing component ID, the referencing page slug, and the exact location.

---

### User Story 2 - Developer CLI Validation & Actionable Diagnostics (Priority: P2)

As a site developer or specification author editing a SiteSpec document in YAML or JSON, I want to run a fast CLI command (and programmatic API) that validates my document and prints clear, human-readable, color-coded, actionable error and warning diagnostics with precise path locations, so that I can quickly pinpoint and fix syntax, schema, reference, and integrity errors without inspecting generator stack traces.

**Why this priority**: Developer velocity and adoption depend directly on fast feedback loops and actionable diagnostic reporting. When a spec is rejected, the developer must know immediately what is wrong, where it is located, and how to resolve it.

**Independent Test**: Can be independently verified by executing the validator CLI against a set of deliberate invalid fixtures (e.g., duplicated identifiers, invalid slug characters, missing field types) and asserting that exit codes are non-zero (`1`) and output contains structured error descriptions with document paths.

**Acceptance Scenarios**:

1. **Given** a developer running `sitespec validate <path-to-spec>`, **When** the specification contains errors, **Then** the CLI exits with status code 1, formats each diagnostic with severity (`ERROR`, `WARNING`, `INFO`), human-readable message, and target path (e.g., `pages[2].blocks[0].component`), and prints a summary count of errors and warnings.
2. **Given** a developer running `sitespec validate <path-to-spec> --strict`, **When** the specification contains no errors but has warnings (e.g., an entity defined in the content model that is not referenced by any page or collection), **Then** the CLI treats warnings as errors and exits with status code 1.
3. **Given** a developer requesting structured output via `sitespec validate <path-to-spec> --json`, **When** the command completes, **Then** it emits a machine-parseable JSON payload containing the validation outcome, execution stages, and diagnostics array suitable for CI/CD and automated tooling.

---

### User Story 3 - Version Management & Compatibility Verification (Priority: P3)

As a platform service or AI Planning Engine submitting a specification, I need the validation engine to inspect the `sitespec_version` header, verify compatibility against supported platform versions, and reject unsupported or future incompatible schemas while offering clear migration/upgrade paths for deprecated formats.

**Why this priority**: Specifications must be durable, portable, and versionable over decades. The validator must safely handle version evolution without crashing or silently misinterpreting older or newer schema constructs.

**Independent Test**: Can be tested by submitting specifications with: (a) supported `1.0.0`, (b) minor backward-compatible version `1.1.0`, (c) unsupported future major version `2.0.0`, and (d) legacy or unrecognized version strings, asserting expected error messages and compatibility flags.

**Acceptance Scenarios**:

1. **Given** a specification with an exact supported semver string (e.g. `1.0.0`), **When** validated, **Then** the engine identifies the schema version and applies the corresponding validation suite.
2. **Given** a specification specifying an incompatible major version (e.g. `2.0.0` when running v1 engine), **When** validated, **Then** the engine rejects the document with an error indicating schema version incompatibility, supported ranges, and required upgrade tooling.
3. **Given** a specification using a deprecated feature or minor version requiring migration, **When** validated, **Then** the engine emits an `INFO` or `WARNING` diagnostic specifying the deprecation notice and recommended upgrade target without breaking validation if otherwise valid.

---

### Edge Cases

- **Circular Entity Relationships**: What happens when Entity A references Entity B (via 1-to-many or 1-to-1) and Entity B references Entity A in a cyclic composition without termination? The validator must detect cyclical loops during relational analysis and flag circular dependencies that prevent deterministic data generation or seeding.
- **Deep Broken Component References in Nested Slots**: How does the validator handle components slotted inside other components (nested block trees) that reference non-existent component templates? The validator must traverse component slot trees recursively and pinpoint the exact hierarchical path of missing component declarations.
- **Duplicate Identifiers Across Distinct Namespaces**: What happens if an entity field slug has the same name as an entity slug, or a taxonomy slug matches a page slug? The validator must enforce slug and identifier uniqueness within each respective namespace and flag cross-namespace collisions where routing ambiguity would occur (e.g., a taxonomy archive slug conflicting with a top-level page slug).
- **Malformed YAML / Invalid Syntax**: What happens if the input file cannot be parsed as valid YAML or JSON? The engine must catch parsing failures gracefully at Stage 1, returning an actionable parse diagnostic (line, column, syntax error snippet) rather than an unhandled runtime exception.
- **Canonical Hash Verification Mismatch**: What happens when an author or tool tampers with a specification that includes a canonical hash digest in its metadata? The validator must report a checksum mismatch warning/error explaining that specification content was modified without updating the canonical digest.
- **Massive Specifications Performance**: What happens when validating a spec with hundreds of pages and thousands of fields? The validator pipeline must complete multi-stage validation in sub-second time without quadratic traversal blowups.

## Requirements *(mandatory)*

### Functional Requirements

#### 1. Pipeline Architecture & Execution Stages
- **FR-001**: System MUST execute validation through a multi-stage deterministic pipeline consisting of:
  - **Stage 1: Syntactic & Schema Validation** (structural syntax, required keys, data types, enumerations, version check).
  - **Stage 2: Referential Integrity Validation** (component references, entity references, taxonomy references, navigation link targets, parent-child page hierarchies).
  - **Stage 3: Semantic & Consistency Validation** (identifier uniqueness, circular dependency detection, slug formatting, WCAG contrast constraints, routing conflict detection).
- **FR-002**: System MUST short-circuit pipeline execution if Stage 1 encounters fatal structural errors that prevent relational graph construction, but MUST collect and report all identifiable syntactic errors within Stage 1 simultaneously (no early exit on the first individual syntax error).
- **FR-003**: System MUST execute all validation stages without mutating the input specification.

#### 2. Schema Validation (Stage 1)
- **FR-004**: System MUST validate that all required root-level sections exist: `sitespec_version`, `site`, `design_tokens`, `information_architecture`, and `content_model`.
- **FR-005**: System MUST validate scalar types, nested object structures, arrays, and enum constraints across all sections according to the canonical SiteSpec v1 specification.
- **FR-006**: System MUST validate that `sitespec_version` adheres to Semantic Versioning (`MAJOR.MINOR.PATCH`) and is compatible with the running engine's supported versions (`1.x`).
- **FR-007**: System MUST validate page definitions, ensuring each page declares a title, slug, layout reference, and valid block list.
- **FR-008**: System MUST validate component definitions, ensuring valid component names, category, description, props schema, and slot declarations.
- **FR-009**: System MUST validate design tokens, including color palettes, typography scales, spacing units, and radius scales against defined value formats.

#### 3. Referential Integrity Validation (Stage 2)
- **FR-010**: System MUST verify that every component referenced in page blocks or layout definitions exists in the specification's component registry.
- **FR-011**: System MUST verify that every entity referenced in dynamic page collections or query declarations exists in the `content_model.entities` registry.
- **FR-012**: System MUST verify that every taxonomy referenced in entity definitions or archive pages exists in `content_model.taxonomies`.
- **FR-013**: System MUST verify that internal navigation targets in `site.navigation` (menus, footers) reference existing page slugs or valid external URI patterns.
- **FR-014**: System MUST verify that page parent references (`parent_slug`) point to an existing page in the sitemap.
- **FR-015**: System MUST verify that entity relationship fields point to valid target entities declared in the content model.

#### 4. Relational & Consistency Integrity Validation (Stage 3)
- **FR-016**: System MUST detect and report circular dependencies in page hierarchies (e.g., Page A parent of Page B, Page B parent of Page A).
- **FR-017**: System MUST detect and report circular references in entity relationships where tight circular containment prevents hierarchical generation or seeding.
- **FR-018**: System MUST enforce identifier uniqueness, ensuring no duplicate page slugs, entity slugs, taxonomy slugs, component IDs, or token names exist within their respective namespaces.
- **FR-019**: System MUST detect routing slug collisions, verifying that page routes, taxonomy archives, and entity archive URLs do not overlap ambiguously.
- **FR-020**: System MUST validate that slugs and identifier tokens conform to canonical kebab-case naming constraints (`^[a-z0-9]+(-[a-z0-9]+)*$`).
- **FR-021**: System MUST evaluate design token contrast ratios (WCAG AA compliance: minimum 4.5:1 for standard text, 3:1 for large text) between defined text and background token pairs, reporting warnings or errors for inaccessible pairings.

#### 5. Validation Results & Diagnostics Model
- **FR-022**: System MUST represent validation results in a standardized, immutable result object containing:
  - `valid`: boolean indicator (true if and only if zero `ERROR` diagnostics exist).
  - `spec_version`: detected specification version string.
  - `duration_ms`: pipeline execution duration in milliseconds.
  - `diagnostics`: array of diagnostic items.
  - `stats`: counts of errors, warnings, and infos.
- **FR-023**: Every diagnostic item MUST contain:
  - `severity`: enum of `ERROR`, `WARNING`, `INFO`.
  - `stage`: enum of `SYNTACTIC`, `REFERENTIAL`, `CONSISTENCY`.
  - `code`: standardized machine-readable diagnostic code (e.g., `MISSING_REQUIRED_FIELD`, `UNRESOLVED_COMPONENT_REF`, `CIRCULAR_PAGE_HIERARCHY`, `DUPLICATE_SLUG`, `WCAG_CONTRAST_FAIL`).
  - `message`: human-readable, actionable description of the issue.
  - `path`: JSON-pointer or dotted path to the invalid element in the document (e.g., `information_architecture.pages[0].slug`).
  - `suggestion`: (optional) recommended remedy or correction.
- **FR-024**: System MUST classify fatal issues as `ERROR` (blocks generation), non-fatal quality issues as `WARNING` (unused entities, contrast issues, deprecated properties), and guidance notices as `INFO` (recommended additions, schema version notes).

#### 6. Developer Experience & Interface
- **FR-025**: System MUST provide a programmatic API (`validateSiteSpec(spec, options)`) for use by Node.js applications, CI pipelines, and downstream generators.
- **FR-026**: System MUST provide a command-line interface (`sitespec validate <file>`) with:
  - Human-friendly colorized terminal output with clear tables/badges.
  - Machine-readable JSON output flag (`--json`).
  - Strict mode flag (`--strict`) to fail on warnings.
  - Hash verification flag (`--verify-hash`) to check canonical document digest integrity.
  - Explicit exit codes: `0` for success, `1` for validation failure, `2` for internal/file-system error.
- **FR-027**: Validation engine MUST operate with zero network dependencies and zero dependency on target generator frameworks (Astro, WordPress, ACF, WPGraphQL).

### Key Entities *(include if feature involves data)*

- **SiteSpec Document**: The input document containing site identity, design tokens, information architecture, and content models.
- **Validation Pipeline**: The sequential execution harness coordinating validation stages and diagnostic aggregation.
- **Validation Stage**: A discrete inspection phase (`Syntactic`, `Referential`, `Consistency`) implementing a specific validation concern.
- **Diagnostic Record**: An individual finding produced during validation, encapsulating severity, stage, error code, human-readable message, JSON path, and suggested remediation.
- **Validation Result**: The comprehensive summary report returned to callers, containing overall pass/fail status, duration, stats, and diagnostic records.
- **Reference Graph**: An internal directed graph constructed from page hierarchies, component slots, entity relationships, and taxonomy links used for cycle detection and reference validation.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: **100% Deterministic Rejection**: All specifications with schema violations, broken component/entity references, circular hierarchies, or duplicate slugs are rejected 100% of the time with zero unhandled exceptions.
- **SC-002**: **Zero False Positives on Valid Specs**: Valid reference specifications (including `veridian-peak-advisory.sitespec.yaml`) validate with `valid: true` and 0 errors across 100% of test runs.
- **SC-003**: **Sub-100ms Validation Speed**: Single document validation across all 3 stages executes in under 100 milliseconds for standard specifications (< 50 pages, < 20 entities) on developer machines.
- **SC-004**: **100% Path Accuracy**: Every error diagnostic correctly identifies the document path down to the specific property or array index responsible for the failure.
- **SC-005**: **Zero Generator Contamination**: 100% of downstream generators can execute without performing secondary schema or reference validation checks.
- **SC-006**: **Strict Technology Independence**: 0 imports or references to Astro, WordPress, ACF, WPGraphQL, or deployment services exist within the validator package.

## Assumptions

- Specifications are provided as parsed JavaScript objects or valid YAML/JSON files.
- The canonical specification version targeted is SiteSpec v1 (`1.0.0`), with forward-compatible structure for future minor versions (`1.x`).
- Developers run Node.js 20+ runtime environment.
- Downstream generators will strictly invoke `validateSiteSpec()` (or consume validator-certified outputs) as a prerequisite step before performing any file generation.
- Design token color definitions are valid hex, rgb, or hsl strings amenable to standard relative luminance calculations.

