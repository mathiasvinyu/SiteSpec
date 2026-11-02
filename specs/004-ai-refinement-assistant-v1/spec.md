# Feature Specification: AI Refinement Assistant v1

**Feature Branch**: `ai-refinement-assistant-v1`  
**Created**: 2026-11-01  
**Status**: Draft  
**Input**: User description: "Design and implement AI Refinement Assistant v1. The assistant must accept natural language refinement requests and transform them into proposed blueprint and SiteSpec changes. The assistant must never directly modify approved artefacts. Instead it must follow: Request -> Analysis -> Proposed Changes -> Diff -> Impact Analysis -> Human Approval -> Apply. The AI acts as an advisor and planner, not an autonomous editor."

---

## Executive Summary

The SiteSpec platform follows a strict specification-first philosophy established in the Constitution:
- **The Specification Is The Product.**
- **Human approval is mandatory.**
- **AI assists planning and refinement, but does not autonomously modify production implementations or approved specifications.**
- **All changes must be explicit, reviewable, traceable, and versioned.**
- **SiteSpec remains the canonical source of truth.**

While the platform previously empowered users to discover businesses, generate blueprints, review them visually (`Blueprint Visualizer`), compare revisions (`Blueprint Diff Viewer`), and deterministically assemble/generate websites, evolving an approved specification previously required manual edits or full regenerations.

The **AI Refinement Assistant v1** answers the core question: **"What if I want something different?"** It accepts natural language refinement requests (e.g., *"Add a Careers page with job listings"*, *"Expand for multi-location support"*, *"Make the design feel more premium"*), analyzes user intent, synthesizes structured proposed changes across blueprints (Business, Architecture, Content Model, Design System) and SiteSpec, generates downstream impact analyses and semantic diffs, provides clear rationale for every recommendation, and presents them for explicit human governance (Review / Reject / Approve / Request Changes). Only upon explicit human approval is a new immutable version revision created and applied.

---

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Natural Language Refinement Request & Intent Classification (Priority: P1)

As a website owner, business stakeholder, or solution architect, I want to submit natural language refinement requests (e.g., "Add Careers page and job listings", "Add office locations", "Make the design feel more premium", "Reduce navigation complexity"), so that the system accurately classifies my intent into structural, content, business, and design categories with identified targets.

**Why this priority**:
Natural language interpretation is the initial gate. Accurately parsing the intent into affected architectural domains (Business Profile, Information Architecture, Content Model, Design System) without modifying any artefacts is required for downstream change planning.

**Independent Test**:
Submit natural language prompts to the Intent Analysis Engine. The engine deterministically classifies the primary and secondary intent categories (e.g. `ArchitectureChange`, `ContentChange`, `DesignChange`, `BusinessChange`, `MultiBlueprintChange`) and isolates the semantic scope (e.g., target entities, taxonomies, page routes, or design tokens).

**Acceptance Scenarios**:
1. **Given** the input *"Add a Careers page with job listings and job categories"*, **When** analyzed, **Then** the Intent Analysis Engine classifies the intent as a `MultiBlueprintChange` with impacts detected for `ArchitectureBlueprint` (new page, navigation item) and `ContentModel` (Job Listing entity, Job Category taxonomy).
2. **Given** the input *"Make the color palette more premium and increase typography scale for headings"*, **When** analyzed, **Then** the Intent Analysis Engine classifies it as `DesignChange` with target tokens in `DesignSystemBlueprint`.
3. **Given** an ambiguous or unsupported prompt (e.g., *"Deploy this directly to my AWS server right now"*), **When** analyzed, **Then** the engine flags out-of-scope/unsupported actions and guides the user to specification refinement intents.

---

### User Story 2 - Structured Change Proposal & Rationale Generation (Priority: P1)

As a specification architect or product manager, I want the assistant to generate a structured, machine-readable `ChangeProposal` containing atomic operations (`target`, `action`, `payload`) alongside transparent, human-readable rationale for each proposed change, so that I understand what is being proposed and why.

**Why this priority**:
AI must act strictly as an advisor and planner. Generating explicit, declarative proposed operations (`target`, `action`, `payload`) accompanied by clear business/architectural rationale ensures that operations become the common language across refinement, diffing, impact analysis, and approved application without any silent mutations.

**Acceptance Scenarios**:
1. **Given** an approved intent to *"Add Careers"*, **When** the Change Planning Engine runs, **Then** it generates a structured `ChangeProposal` with discrete operations:
   - `target: "architecture.pages"`, `action: "add"`, `payload: { id: "careers", title: "Careers", route: "/careers" }`
   - `target: "architecture.navigation.items"`, `action: "add"`, `payload: { label: "Careers", targetPageId: "careers", location: "header" }`
   - `target: "contentModel.entities"`, `action: "add"`, `payload: { id: "jobListing", name: "Job Listing", fields: [...] }`
   - `target: "contentModel.taxonomies"`, `action: "add"`, `payload: { id: "jobDepartment", name: "Job Department" }`
2. **Given** the generated `ChangeProposal`, **When** the Change Rationale Generator processes it, **Then** each item includes explicit justification (e.g. *"Recruitment workflows require dedicated structured content and search engine discovery for open roles"*).
3. **Given** any proposed change, **When** evaluated against the existing approved specification, **Then** the approved specification file remains 100% byte-identical and unmodified.

---

### User Story 3 - Blueprint & SiteSpec Impact Analysis (Priority: P1)

As a technical lead or engineer, I want to inspect a comprehensive Impact Analysis across all blueprints (Business Profile, Information Architecture, Content Model, Design System) and downstream SiteSpec structures (pages, navigation, schemas, CMS field groups, frontend templates), so that I understand the complete blast radius of the proposed refinement before approval.

**Why this priority**:
High-level intent frequently causes ripple effects across multiple blueprints and downstream adapters (e.g., adding an entity requires new CMS schemas, templates, and routing rules). Surfacing impact analysis guarantees constitutional compliance and avoids surprises.

**Acceptance Scenarios**:
1. **Given** a proposed change adding a `JobListing` entity and `Careers` page, **When** the Impact Analysis Engine runs, **Then** it produces:
   - Blueprint-level impact summary: `ArchitectureBlueprint: MODIFIED`, `ContentModel: MODIFIED`, `DesignSystem: UNCHANGED`, `BusinessProfile: UNCHANGED`.
   - SiteSpec-level itemized impact: `+1 Page`, `+1 Navigation Item`, `+1 Content Entity`, `+1 Taxonomy`, `+5 Fields`.
   - Downstream generator impact flags: WordPress/ACF field group required, WPGraphQL query schema expanded, Astro page route `/careers` required.
2. **Given** a request affecting only design tokens (e.g., color palette tweak), **When** analyzed, **Then** `ContentModel` and `ArchitectureBlueprint` are marked `UNCHANGED`, and affected UI component classes are isolated.

---

### User Story 4 - Diff Integration & Proposal Review Experience (Priority: P2)

As a reviewer or business owner, I want to view a visual and semantic diff between the current approved revision and the proposed refinement (integrating with `blueprint-diff` and `Blueprint Diff Viewer`), and interactively choose to Approve, Reject, or Request Changes, so that human governance is exercised before any version is persisted.

**Why this priority**:
Constitutional Principle VII dictates *Human Review Before Generation*. Integrating change proposals directly into the diff viewer enables reviewers to compare Current vs. Proposed states side-by-side.

**Acceptance Scenarios**:
1. **Given** a generated `ChangeProposal`, **When** the user inspects the diff, **Then** the system presents a unified diff view showing current vs. proposed state for affected blueprints and SiteSpec.
2. **Given** a refinement proposal presented in the CLI or Web Review UI, **When** the user selects `Reject`, **Then** the proposal is discarded, the active specification remains unchanged, and an audit note is recorded.
3. **Given** a refinement proposal, **When** the user selects `Request Changes` with feedback (e.g., *"Keep the careers page, but don't add the department taxonomy yet"*), **Then** the assistant recalculates the proposal with the feedback incorporated.

---

### User Story 5 - Versioning, Audit Trail & Lineage Traceability (Priority: P2)

As an auditor, project lead, or developer, I want approved refinements to create a new immutable specification revision (e.g. `v1.0.0` -> `v1.1.0`) with full bidirectional lineage tracing from user natural language prompt -> intent classification -> change proposal -> affected blueprints -> SiteSpec delta -> final approved revision, so that specification evolution is completely transparent and reproducible.

**Why this priority**:
Traceability and version immutability ensure that teams can track why decisions were made, audit changes over time, and revert or fork specifications deterministically.

**Acceptance Scenarios**:
1. **Given** a user approves a proposed refinement, **When** the Apply action executes, **Then** a new version revision is committed with an audit record storing:
   - `prompt`: The exact original user request.
   - `intent`: Classified intent and timestamp.
   - `proposalId`: ID of the approved proposal.
   - `author`: Reviewer ID/metadata.
   - `parentRevision`: Previous revision hash/tag.
2. **Given** any attribute in the new revision (e.g., `JobListing` entity), **When** inspected for traceability, **Then** the system returns the exact refinement request and rationale that created it.

---

### User Story 6 - CLI & Assistant Workflows (Priority: P3)

As a developer or automation engineer, I want CLI commands (`sitespec refine`, `sitespec proposals`, `sitespec proposals review`, `sitespec proposals apply`) to interact with the Refinement Assistant in terminal and CI workflows, so that refinement is seamlessly integrated into developer environments.

**Why this priority**:
The CLI is the unified entry point of the SiteSpec platform. Providing first-class CLI commands enables both interactive terminal prompts and scripted refinement workflows.

**Acceptance Scenarios**:
1. **Given** an existing SiteSpec project, **When** running `sitespec refine "Add Careers page and job listings"`, **Then** the CLI streams intent analysis, displays proposed changes with rationales, summarizes blueprint impact, presents a semantic diff, and prompts the user for interactive action: `[A]pprove / [R]eject / [C]hange / [V]iew Diff`.
2. **Given** `sitespec proposals list`, **When** executed, **Then** pending, approved, and rejected refinement proposals are displayed with their IDs, timestamps, and target revisions.

---

## Edge Cases

- **Ambiguous or Vague Requests**: The user enters *"Make it better"* or *"Improve things"*. The Intent Analysis Engine must not hallucinate arbitrary changes; it must detect low confidence/ambiguity, provide explanatory feedback, and ask clarifying questions.
- **Contradictory Requests**: The user asks to *"Add a Careers page"* and simultaneously *"Remove all secondary pages"* or violates an existing constraint (e.g. maximum navigation depth). The Change Planning Engine must validate proposed operations against schema constraints and surface conflicts in the Impact Analysis.
- **Circular or Idempotent Requests**: The user requests an entity or page that already exists (e.g., *"Add About Us page"* when `/about` already exists). The system must detect existing elements and classify the change as `NO-OP` or `MODIFY`, noting that the element is already present.
- **Token/Style Out of Bounds**: The user asks for unsupported design configurations (e.g., *"Use neon green text on bright yellow background"*). The assistant must evaluate design system constraints and warn about accessibility (WCAG contrast) violations.
- **Unreachable / Network AI Service Degradation**: If external LLM/AI services are unavailable or timeout, the engine must fail gracefully with descriptive error messages without corrupting or modifying local state.
- **Concurrent Proposals**: If multiple proposals are generated against the same baseline revision, applying one proposal must detect that baseline revision has moved, triggering a rebase/re-validation check on pending proposals.

---

## Requirements *(mandatory)*

### Functional Requirements

#### Refinement Request & Intent Analysis
- **FR-001**: System MUST provide a Refinement Request Engine accepting natural language text inputs targeting site evolution.
- **FR-002**: System MUST provide an Intent Analysis Engine that parses user requests and classifies them into:
  - `BusinessChange` (value proposition, target audience, brand pillars)
  - `ArchitectureChange` (pages, navigation hierarchy, routes, hierarchy structure)
  - `ContentChange` (entities, schemas, fields, taxonomies, relationships)
  - `DesignChange` (color tokens, typography, spacing, component styles)
  - `MultiBlueprintChange` (spanning two or more blueprint domains)
- **FR-003**: System MUST identify affected target entities, pages, tokens, and blueprints during intent analysis prior to change planning.
- **FR-004**: System MUST handle underspecified or out-of-scope requests by returning structured ambiguity warnings and clarification guidance.

#### Change Planning & Proposal Generation
- **FR-005**: System MUST provide a Change Planning Engine that transforms classified intent into a structured, machine-readable `ChangeProposal`.
- **FR-006**: Every `ChangeProposal` MUST specify atomic operations (`ADD`, `MODIFY`, `REMOVE`, `MOVE`, `RENAME`) targeting specific paths in blueprints and SiteSpec.
- **FR-007**: System MUST provide a Change Rationale Generator that provides clear, contextual justification and business reasoning for every individual proposed change item.
- **FR-008**: System MUST NEVER directly mutate or overwrite approved blueprints or canonical SiteSpec files during proposal generation. All proposed changes MUST remain isolated in a staging proposal model.

#### Impact Analysis & Semantic Diff Integration
- **FR-009**: System MUST perform Blueprint Impact Analysis, identifying affected blueprints (`MODIFIED`, `UNCHANGED`, `REMOVED`) and their change counts.
- **FR-010**: System MUST perform SiteSpec Impact Analysis, itemizing added/modified/removed pages, navigation links, content entities, taxonomies, and fields.
- **FR-011**: System MUST identify downstream generation impacts (e.g., WordPress ACF field groups, WPGraphQL schemas, Astro static routes/components, deployment routing).
- **FR-012**: System MUST integrate with `diff-engine` and `blueprint-diff` to generate before-and-after semantic diffs between current revision and proposed revision.

#### Human Review, Governance & Application
- **FR-013**: System MUST provide an interactive Review Experience supporting explicit human actions:
  - `Approve`: Confirms the proposal and schedules application.
  - `Reject`: Discards the proposal with optional audit feedback.
  - `Request Changes`: Allows the user to provide refinement feedback to re-prompt the Change Planner.
- **FR-014**: System MUST prohibit automatic approval or autonomous background application of change proposals.
- **FR-015**: When a proposal is approved, System MUST apply the planned changes deterministically to create a new version revision (e.g., revision `v1.1.0` following `v1.0.0`).
- **FR-016**: System MUST persist an immutable audit trail and lineage record connecting:
  `User Request -> Intent Classification -> Change Proposal -> Impact Analysis -> Reviewer Action -> Applied Revision`.

#### Package Architecture & Tooling
- **FR-017**: System architecture MUST be decomposed into modular packages within the monorepo:
  - `packages/refinement-assistant`: Core orchestrator, coordination of refinement lifecycle.
  - `packages/change-planner`: Generates structured change proposals and atomic delta operations.
  - `packages/impact-analysis`: Analyzes blueprint, SiteSpec, and downstream blast radius.
  - `packages/refinement-prompts`: Canonical prompt templates, few-shot examples, and schema extractors.
  - `packages/change-rationale`: Contextual justification and explanation generator.
- **FR-018**: System MUST expose CLI commands under `sitespec refine` and `sitespec proposals` to support interactive terminal refinement workflows.

---

### Key Entities

- **`RefinementRequest`**: Represents the raw incoming user prompt, requesting user identity, target baseline revision ID, and creation timestamp.
- **`RefinementIntent`**: The classified interpretation of the request, including primary/secondary category (`Business`, `Architecture`, `Content`, `Design`, `Multi`), target domain keywords, confidence score, and detected ambiguities.
- **`ChangeProposal`**: Staged collection of proposed atomic operations against blueprints and SiteSpec, containing `proposalId`, `targetRevisionId`, `status` (`DRAFT`, `PENDING_REVIEW`, `APPROVED`, `REJECTED`, `SUPERSEDED`), operations array, and creation timestamp.
- **`ProposedOperation`**: An atomic change item within a proposal serving as the universal language across refinement, diffing, impact analysis, and approved revision application:
  - `id`: string
  - `target`: string (hierarchical path, e.g. `"architecture.pages"`, `"contentModel.entities"`, `"designSystem.tokens.colors"`)
  - `action`: `'add'` | `'remove'` | `'modify'` | `'rename'` | `'move'`
  - `payload`: unknown (structured element definition, e.g. `{ id: "careers", title: "Careers", route: "/careers" }`)
  - `previousValue`?: unknown (prior snapshot when modifying, removing, or renaming)
  - `rationale`?: string (contextual justification)
- **`ImpactReport`**: Detailed blast-radius assessment containing affected blueprint statuses, SiteSpec structural delta counts, downstream adapter requirements (ACF, WPGraphQL, Astro), and risk/severity rating.
- **`RefinementAuditRecord`**: Immutable record documenting the lineage from user request, intent, proposal, reviewer decision, and resultant revision ID.

---

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: Natural language refinement requests transform into structured, schema-compliant `ChangeProposal` objects 100% of the time without syntax or schema validation failures.
- **SC-002**: 100% of approved baseline specifications remain strictly unmodified until explicit user approval is executed (zero unauthorized mutations).
- **SC-003**: The Intent Analysis Engine correctly identifies affected blueprints and primary intent category with >= 95% accuracy across reference benchmark tests (`Add Careers`, `Add Locations`, `Make Design Premium`, `Add FAQ`, `Remove Blog`).
- **SC-004**: 100% of proposed operations in a `ChangeProposal` include non-empty, contextually relevant rationale explanations.
- **SC-005**: Blueprint and SiteSpec impact analysis reports are generated in under 1.5 seconds for standard site specifications (< 50 pages, < 20 content entities).
- **SC-006**: Generated proposals integrate directly with `blueprint-diff`, displaying before-and-after visual/semantic diffs without manual conversion steps.
- **SC-007**: End-to-end lineage traceability from user prompt to approved revision is preserved for 100% of applied refinements.

---

## Assumptions & Boundaries

- **Assumptions**:
  - The project already has an initialized SiteSpec and baseline blueprints (e.g. from Business Discovery, Information Architecture, Content Model, and Design System engines).
  - An LLM service adapter or mock LLM provider is available to execute prompt templates within `packages/refinement-prompts`.
  - The diffing engine (`packages/diff-engine` and `packages/blueprint-diff`) and impact analysis foundations are leveraged to display semantic changes.
- **Boundaries & Non-Goals**:
  - **No Autonomous Direct Editing**: The AI Refinement Assistant cannot directly edit production files or bypass human review.
  - **No Automatic Approval**: Changes cannot be auto-approved or silently applied in the background without user confirmation.
  - **No Autonomous Code Generation or Publishing**: The assistant modifies specifications and blueprints; it does not directly write custom application code or publish to live web servers.
  - **No Live Production Database Mutations**: The assistant does not connect to live WordPress or database instances to alter live content.

