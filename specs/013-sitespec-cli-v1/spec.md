# Feature Specification: SiteSpec Unified CLI v1

**Feature Branch**: `siteSpec-cli-v1`

**Created**: 2026-11-01

**Status**: Draft

**Input**: User description: "Create a unified command-line interface that exposes the complete SiteSpec platform workflow. The CLI should become the reference implementation of the platform experience before richer visual interfaces are developed. The CLI must support: Business Discovery -> Architecture -> Content -> Design -> SiteSpec -> Generation -> Deployment through a consistent command structure."

## User Scenarios & Testing *(mandatory)*

### User Story 1 - End-to-End Autonomous Pipeline Execution via `sitespec run` (Priority: P1)

As a site creator or developer, I want to provide a business description file and execute the complete pipeline (`sitespec run --input business.md`) in one command so that all intermediate blueprints, the canonical `site.spec.yaml`, generated website code, and verified build packages are created seamlessly.

**Why this priority**: It delivers immediate, high-impact demonstration of the entire SiteSpec vision, proving the integrated workflow from raw natural language intent down to deployable targets from a single entry point.

**Independent Test**: Can be tested by invoking `sitespec run --input business-description.md` on a new project directory and verifying that all five core artefacts (`business-profile.yaml`, `architecture-blueprint.yaml`, `content-model.yaml`, `design-system.yaml`, `site.spec.yaml`), valid generation output, and build outputs are generated without error.

**Acceptance Scenarios**:

1. **Given** a valid business description markdown file (`business.md`), **When** running `sitespec run --input business.md`, **Then** the CLI executes discovery, architecture, content, design, synthesis, validation, and generation sequentially, producing all valid blueprint artefacts and compiled implementation code.
2. **Given** a missing or unreadable input file, **When** running `sitespec run --input missing.md`, **Then** the CLI halts immediately with an actionable error diagnostic indicating the file cannot be accessed.
3. **Given** a step in the pipeline fails semantic validation, **When** running `sitespec run`, **Then** execution terminates at the failing step with clear error diagnostics and does not proceed to downstream generation.

---

### User Story 2 - Granular Step-by-Step Pipeline & Artefact Creation (Priority: P1)

As a system architect or developer, I want to run individual lifecycle commands (`init`, `discover`, `architecture`, `content`, `design`, `synthesize`, `validate`) sequentially so that I can inspect, edit, and version each discrete YAML blueprint artefact before advancing down the pipeline.

**Why this priority**: "Pipelines Over Features" and "Artefacts Are First-Class" are foundational platform principles. Granular control allows human oversight and iterative refinement between pipeline stages.

**Independent Test**: Can be tested by initializing a project (`sitespec init demo-site`), running each step individually, and verifying that each command reads its prerequisite artefacts and creates the expected output YAML artefact.

**Acceptance Scenarios**:

1. **Given** an empty or new folder, **When** running `sitespec init my-site`, **Then** a project directory is created containing standard project configuration and scaffolded artefact placeholders.
2. **Given** a business description file, **When** running `sitespec discover --input business.md`, **Then** a valid `business-profile.yaml` artefact is produced.
3. **Given** a valid `business-profile.yaml`, **When** running `sitespec architecture`, **Then** an `architecture-blueprint.yaml` artefact is produced.
4. **Given** `business-profile.yaml` and `architecture-blueprint.yaml`, **When** running `sitespec content`, **Then** a `content-model.yaml` artefact is produced.
5. **Given** the business, architecture, and content blueprints, **When** running `sitespec design`, **Then** a `design-system.yaml` artefact is produced.
6. **Given** all four upstream blueprint artefacts, **When** running `sitespec synthesize`, **Then** the canonical `site.spec.yaml` specification is assembled.
7. **Given** a generated `site.spec.yaml`, **When** running `sitespec validate site.spec.yaml`, **Then** the CLI checks schema, routes, navigation, and cross-references, reporting checklist validation status.

---

### User Story 3 - Code Generation, Build, and Deployment Execution (Priority: P2)

As a developer or release engineer, I want to generate target framework source code, run builds, and deploy using configured adapters (`generate`, `build`, `deploy`) so that the canonical specification compiles into functional web properties.

**Why this priority**: Completes the bridge between abstract specifications and production environments, supporting deterministic target compilation.

**Independent Test**: Can be tested by executing `sitespec generate --target astro`, `sitespec build`, and `sitespec deploy --dry-run` against a validated `site.spec.yaml` and verifying code emission, build packaging, and deployment manifest readiness.

**Acceptance Scenarios**:

1. **Given** an approved `site.spec.yaml`, **When** running `sitespec generate --target astro`, **Then** deterministic Astro frontend code and project files are emitted into the target output directory.
2. **Given** an approved `site.spec.yaml`, **When** running `sitespec generate --target wordpress`, **Then** deterministic WordPress/ACF/WPGraphQL artefacts are emitted.
3. **Given** generated project code, **When** running `sitespec build`, **Then** the CLI invokes build compilers, executes verification checks, and outputs a verified deployment package.
4. **Given** a built package, **When** running `sitespec deploy --provider cloudflare` (or default adapter), **Then** the package is deployed to the configured target hosting provider.

---

### User Story 4 - Human Review, Inspection, and Version Diffing (Priority: P3)

As a designer, content strategist, or business stakeholder, I want to review blueprint artefacts in human-friendly CLI views (`review`), diff versions (`diff`), or walk through an interactive step-by-step assistant (`wizard`) with `--review` and `--approve` flags.

**Why this priority**: Supports "Human Review Before Generation" and ensures non-technical stakeholders or developers can audit, compare, and approve changes safely.

**Independent Test**: Can be tested by invoking `sitespec review architecture` to view structured terminal representations of pages and navigation, and `sitespec diff site.v1.yaml site.v2.yaml` to view clean semantic additions and deletions.

**Acceptance Scenarios**:

1. **Given** an `architecture-blueprint.yaml`, **When** running `sitespec review architecture`, **Then** the CLI renders an inspectable summary of pages, navigation hierarchies, and user journeys.
2. **Given** two specification versions (`site.v1.yaml` and `site.v2.yaml`), **When** running `sitespec diff site.v1.yaml site.v2.yaml`, **Then** the CLI displays a semantic diff highlighting added, modified, or removed pages, entities, and tokens.
3. **Given** any generative pipeline command, **When** passed `--review`, **Then** the command displays the proposed artefact diff or summary and prompts for explicit user approval before saving to disk unless `--approve` is specified.
4. **Given** a new or existing project, **When** running `sitespec wizard`, **Then** an interactive guided flow steps through discovery, architecture, content, design, synthesis, and generation with interactive review gates.

---

### Edge Cases

- **Missing Prerequisite Artefacts**: When running a downstream command (e.g. `sitespec synthesize`) without prerequisite files (e.g. `design-system.yaml`), the CLI halts with an explicit error naming the missing prerequisite and the command required to generate it.
- **Uncommitted/Overwritten Artefacts**: When a command is re-run and an existing target artefact is present without `--force` or `--approve`, the CLI warns the user or prompts to prevent accidental data loss.
- **Malformed YAML or Invalid Schema**: When an input YAML file has syntax errors or schema violations, the CLI outputs exact file locations, line/column coordinates, and clear diagnostic explanations.
- **Unsupported Target Adapter**: When `--target` specifies an unknown or unsupported engine, the CLI lists currently supported target adapters and exits with a non-zero exit code.
- **Non-Interactive CI Environments**: When running in non-interactive environments (e.g. CI/CD pipelines) without a TTY, interactive prompts are disabled, requiring explicit flags (e.g. `--approve` or `--non-interactive`) or failing safely.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: System MUST provide a unified command executable `sitespec` exposing all platform lifecycle subcommands.
- **FR-002**: System MUST implement `sitespec init <project-name>` to bootstrap a new project directory containing standard project configuration and scaffolded artefact files.
- **FR-003**: System MUST implement `sitespec discover --input <path>` to transform business descriptions into a canonical `business-profile.yaml`.
- **FR-004**: System MUST implement `sitespec architecture` consuming `business-profile.yaml` to produce `architecture-blueprint.yaml`.
- **FR-005**: System MUST implement `sitespec content` consuming `business-profile.yaml` and `architecture-blueprint.yaml` to produce `content-model.yaml`.
- **FR-006**: System MUST implement `sitespec design` consuming `business-profile.yaml`, `architecture-blueprint.yaml`, and `content-model.yaml` to produce `design-system.yaml`.
- **FR-007**: System MUST implement `sitespec synthesize` consuming all four blueprint artefacts to produce the authoritative canonical `site.spec.yaml`.
- **FR-008**: System MUST implement `sitespec validate <path>` to validate any specification or blueprint against its respective schema and semantic integrity rules (routes, navigation, entity relationships, token references).
- **FR-009**: System MUST implement `sitespec generate --target <adapter>` to deterministically generate target implementation code (supporting `--target astro` and `--target wordpress`).
- **FR-010**: System MUST implement `sitespec build` to execute verification and compilation checks and package the generated site.
- **FR-011**: System MUST implement `sitespec deploy [--provider <provider>]` to trigger deployment using configured deployment adapters (such as Cloudflare).
- **FR-012**: System MUST implement `sitespec run --input <path>` as a single orchestration command that executes the complete pipeline end-to-end (`discover -> architecture -> content -> design -> synthesize -> validate -> generate`).
- **FR-013**: System MUST support `--review` and `--approve` flags on generative commands to enforce human oversight before writing or finalizing artefacts.
- **FR-014**: System MUST implement `sitespec review <artefact>` to provide formatted, human-readable terminal summaries of blueprints and specifications.
- **FR-015**: System MUST implement `sitespec diff <spec1> <spec2>` to display semantic diffs between specification versions.
- **FR-016**: System MUST implement `sitespec wizard` to provide an interactive, step-by-step guided workflow across the entire pipeline.
- **FR-017**: All commands MUST output clean, predictable exit codes (0 for success, non-zero for failures) and support structured logging and verbose/quiet output flags.

### Key Entities *(include if feature involves data)*

- **Project Workspace**: The root directory housing project configuration and portable YAML artefacts.
- **Business Profile Artefact (`business-profile.yaml`)**: Structured business intent, target audiences, brand goals, offering categories, and value propositions.
- **Architecture Blueprint Artefact (`architecture-blueprint.yaml`)**: Sitemap, route hierarchies, page types, navigation menus, and user journey definitions.
- **Content Model Artefact (`content-model.yaml`)**: Entity types, fields, relationships, taxonomies, and component data schemas.
- **Design System Artefact (`design-system.yaml`)**: Color palettes, typography scales, spacing tokens, and visual styling rules.
- **Canonical SiteSpec Artefact (`site.spec.yaml`)**: The comprehensive, authoritative website specification integrating architecture, content, design, and page layouts.
- **Target Generation Bundle**: The emitted code, component implementations, CMS configurations, and deployment assets produced for specific adapters.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: A user can execute the entire pipeline from raw description to generated target site using `sitespec run --input business.md` in under 60 seconds (excluding external network installations).
- **SC-002**: 100% of generated YAML artefacts conform strictly to their respective schema definitions and pass automated validation checks.
- **SC-003**: All individual lifecycle commands (`init`, `discover`, `architecture`, `content`, `design`, `synthesize`, `validate`, `generate`, `build`, `deploy`) can be executed independently in sequence with 100% deterministic reproducibility.
- **SC-004**: Specification diffing (`sitespec diff`) accurately isolates and reports additions, modifications, and deletions across page routes, content entities, and design tokens.
- **SC-005**: 100% of error scenarios (missing prerequisites, schema violations, invalid targets) yield clear, actionable diagnostics identifying the error and remediation step.

## Assumptions

- The CLI implementation leverages the existing platform engine packages (`@sitespec/business-discovery`, `@sitespec/information-architecture`, `@sitespec/content-model`, `@sitespec/design-system`, `@sitespec/sitespec-generator`, `@sitespec/astro-generator`, `@sitespec/wordpress-adapter`, etc.) as underlying service libraries.
- The project is organized as a monorepo workspace supporting dedicated CLI packages (e.g. `packages/cli`, `packages/cli-commands`, `packages/cli-renderers`, `packages/cli-review`, `packages/cli-wizard`).
- Default target for generation is `astro` when not explicitly specified, and default deployment adapter aligns with configured platform adapters (Cloudflare).
- In non-interactive environments (CI), commands default to accepting generation without blocking on interactive prompts, or require `--approve` when `--review` is active.

