# Feature Specification: Retire Pre-Made Templates & Hardcoded Domain Processes

**Feature Branch**: `038-retire-premade-templates`

**Created**: 2026-12-10

**Status**: Draft

**Input**: User description: "Going forward, let's do away with the pre-made templates and any hard coded processes. Then we can clearly start building using the Brief, Research, Structure, Design, Build, Review & Approve, Publish workflow. Follow Constitution v1.1.0 (Principle XVII: Zero Pre-Made Templates & Zero Hardcoded Domain Processes) and align with the current architecture before shifting things around."

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Start Every Project From a Blank Canonical Scaffold (Priority: P1)

When a user initializes a new website project from the Studio or the CLI, they always start from a single minimal, clean blank specification scaffold with no fictional business copy, no industry archetype picker, and no pre-filled marketing sections.

**Why this priority**: Eliminating pre-made industry templates is the foundational shift mandated by Constitution v1.1.0 Principle XVII. Until every new project starts blank, fictional sample data continues to leak into real projects and bypasses the Brief → Research → Structure workflow.

**Independent Test**: Initialize a new project via both the CLI and the Studio, inspect the created specification, and confirm it contains only the user's project name and blank stage scaffolds—with zero pre-made industry templates offered or selectable.

**Acceptance Scenarios**:

1. **Given** a user runs project initialization with a project name, **When** the command executes, **Then** the system creates a clean blank specification scaffold ready for the Brief stage without offering or loading any pre-made industry templates (`professional-services`, `saas`, `local-business`, `enterprise`, `contractor`).
2. **Given** a user passes a retired industry template flag during project initialization, **When** the command executes, **Then** the system refuses the request with a clear, actionable message explaining that pre-made industry templates have been retired in favor of the blank seven-stage workflow.
3. **Given** an automated test suite or documentation walkthrough needs a complete approved example, **When** it loads the tracked reference fixture, **Then** the reference fixture remains available strictly for verification and documentation and is never exposed as a user-facing starter template.

---

### User Story 2 - Remove Hardcoded Archetype Wizards & Canned Template Injectors From Studio (Priority: P1)

When a user opens the Studio, they are no longer presented with the legacy fixed-archetype Discovery Wizard or keyword-matched canned section/theme injectors that bypass research and inject hardcoded domain copy.

**Why this priority**: Keeping hardcoded wizards and canned template drawers in Studio directly violates Constitution v1.1.0 Principles XVII and XVIII, creates competing authoring surfaces, and confuses novices about the true workflow.

**Independent Test**: Open the Studio in a browser and verify that neither the fixed-archetype Discovery Wizard tab nor the keyword-matched canned template drawer exists, and that every remaining authoring action operates strictly through the validated specification workflow.

**Acceptance Scenarios**:

1. **Given** a user opens the Studio, **When** the interface loads, **Then** the legacy Discovery Wizard tab and fixed-archetype build flow are no longer present in the UI or active Studio workflows.
2. **Given** a user interacts with the Studio preview or project workspace, **When** inspecting available authoring drawers, **Then** the hardcoded keyword-matched template injector is removed so no canned section copy or hardcoded industry recipes can be injected.
3. **Given** a user switches between Studio surfaces, **When** reviewing all remaining capabilities, **Then** no UI control fabricates domain copy from hardcoded industry recipes.

---

### User Story 3 - Cleanly Retire Archetype Packages, Scaffolding Flows & Obsolete References (Priority: P2)

After pre-made templates and hardcoded domain recipes are removed from project creation and the Studio, the repository's auxiliary scaffolding commands, workspace packages, documentation, and test suites reflect the single blank-starter model with zero broken links, dead references, or failing quality gates.

**Why this priority**: Leaving orphaned industry-recipe packages, broken docs, or archetype-dependent commands behind undermines maintainability and misleads contributors and testers.

**Independent Test**: Run full type checking, standalone builds, automated unit/integration tests, and real-browser end-to-end tests from a clean state and confirm all pass with zero references to retired industry templates in user-facing help or onboarding guides.

**Acceptance Scenarios**:

1. **Given** a user invokes auxiliary scaffolding commands (`create-sitespec` or `sitespec spin`), **When** creating a new workspace, **Then** those commands follow the agreed retirement behavior without relying on pre-made industry archetypes.
2. **Given** a contributor runs the full CI verification suite (type check, standalone build, automated tests, and browser tests), **When** the run completes, **Then** 100% of active checks pass without depending on retired pre-made templates.
3. **Given** a new tester reads the README and onboarding quickstart, **When** following the documented setup steps, **Then** every documented command matches the retired-template, blank-starter workflow.

---

### Edge Cases

- **Existing projects created earlier**: Users who already have a valid `sitespec.yaml` on disk MUST still be able to open, validate, edit, preview, approve, and generate their project without interruption.
- **Retired CLI flags**: Users running scripts or muscle-memory commands with `--template saas` or `--archetype professional-services` MUST receive a clear error naming the retirement and pointing to the blank starter rather than silently falling back or crashing with a missing-file stack trace.
- **Reference fixture integrity**: Automated validation, generation-gate, and browser tests that rely on the complete approved reference fixture MUST continue passing without interruption.
- **Empty / brand-new workspace in Studio**: Opening Studio in a folder with no `sitespec.yaml` MUST cleanly offer starting a new blank project without falling back to any legacy demo or wizard screen.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: Project initialization MUST create a minimal, clean blank canonical specification scaffold with no pre-made industry template options (`professional-services`, `saas`, `local-business`, `enterprise`, `contractor`).
- **FR-002**: Project initialization MUST reject retired industry template names with a clear, human-readable message explaining that pre-made templates have been retired and directing the user to the blank seven-stage workflow.
- **FR-003**: The Studio MUST remove the fixed-archetype Discovery Wizard UI, its hardcoded recipe engine, and its associated build endpoint so no workflow fabricates a site from pre-made industry templates.
- **FR-004**: The Studio MUST remove the keyword-matched canned template drawer and its associated endpoints so no hardcoded section or palette copy is injected via keyword rules.
- **FR-005**: The repository MUST retain the approved reference specification fixture exclusively for automated verification and documentation, and MUST NOT expose it as a project-creation starter template.
- **FR-006**: Auxiliary scaffolding workflows (`create-sitespec` and `sitespec spin`) MUST remain available and MUST scaffold exclusively from the single blank canonical starter, rejecting any retired industry archetype or template flags (`--template`, `--archetype`) with a clear migration error.
- **FR-007**: Retired pre-made industry template files, hardcoded industry recipe packages, and legacy archetype engines MUST be deleted outright from the active repository tree (relying on the annotated `pre-template-retirement-2026-12-10` git tag on `main` for full history preservation).
- **FR-008**: Every existing valid specification opened in the CLI or Studio MUST remain fully readable, validatable, editable, previewable, and generatable after retirement.
- **FR-009**: User-facing CLI help text, README, and onboarding guides MUST remove references to pre-made industry templates and fixed-archetype wizards and document the single blank-starter workflow.

### Key Entities

- **Blank Specification Scaffold**: The single canonical starting specification created for every new project—containing minimal site identity slots and empty/placeholder stage structures ready to be populated across Brief, Research, Structure, Design, Build, Review & Approve, and Publish.
- **Reference Test Fixture**: The single complete, approved, hash-verified specification maintained strictly for automated verification and documentation examples, never used to initialize real user projects.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: 100% of newly initialized projects (via CLI or Studio) start from the single blank canonical scaffold with zero fictional industry copy from retired archetypes.
- **SC-002**: Zero pre-made industry template files (`professional-services`, `saas`, `local-business`, `enterprise`, `contractor`), fixed-archetype wizards, or keyword-matched template injectors remain reachable from active CLI or Studio workflows.
- **SC-003**: 100% of automated quality gates (type checking, standalone build, standalone CLI smoke tests, unit/integration suite, and real-browser end-to-end tests) pass on the feature branch after retirement.
- **SC-004**: Any user passing a retired `--template` or `--archetype` flag receives an actionable migration message in under 1 second with a non-zero exit status.

## Assumptions

- Removing the legacy Discovery Wizard tab and canned template drawer happens in this feature; the full novice-first Studio UI redesign and prominent top-level **+ New Project** chrome rework will follow in dedicated subsequent feature branches so each branch stays focused and reviewable.
- Exhaustive per-stage authoring forms (including the interactive Structure sitemap + per-page section builder) will follow immediately on the next feature branch once the pre-made template dead weight is cleared out.
- The annotated safety-net tag `pre-template-retirement-2026-12-10` on `main` preserves the full pre-retirement state regardless of whether retired files are deleted or archived.
