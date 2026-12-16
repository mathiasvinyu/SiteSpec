# SiteSpec Constitution

## 1. Mission

SiteSpec exists to transform how modern websites are conceived, engineered, and maintained by making a structured, canonical **Website Specification**—rather than transient source code—the enduring foundation of every digital web property. The platform empowers users to progress from business brief and real research through structured information architecture, design tokens, and reviewed content to deterministically generate a production-ready website that outlives any single framework, CMS, hosting provider, or AI model.

## 2. Vision

Build a specification-first website generation platform where business intent, research evidence, information architecture, content models, design tokens, and delivery requirements are captured in a portable, human-auditable, machine-validated specification. While the platform initially delivers a self-contained local Studio & CLI (following GitHub Spec Kit methodology) targeting **Astro** (frontend), **Payload CMS** (optional headless CMS), and portable edge deployment configs (with archived/pluggable adapters for WordPress, ACF, WPGraphQL, Sanity, Next.js, Cloudflare, Vercel, and Netlify), every target technology is strictly an interchangeable implementation adapter. Over a 5–10 year horizon, as frontend frameworks, CMS platforms, cloud providers, and AI models inevitably evolve, any website on the platform MUST be fully regenerable into new target stacks from its canonical specification alone.

## 3. Foundational Doctrine

**The Specification Is The Product.**

- The platform's primary, authoritative artefact is the **Website Specification**.
- Generated websites, CMS configurations, content schemas, GraphQL queries, deployment manifests, and source code files are strictly **derived outputs**.
- Every architectural, product, and engineering decision MUST preserve the integrity, portability, versionability, and longevity of the specification above any implementation technology.
- Website specifications MUST outlive frontend frameworks, CMS platforms, deployment providers, and AI models.
- The platform MUST be capable of deterministically regenerating complete websites from approved specifications at any time.
- No generated artefact MAY ever become the authoritative source of truth.

## Core Principles

### I. The Specification Is The Product

The canonical Website Specification MUST capture all domain semantics—site identity, research evidence, information architecture, page blueprints, component contracts, content models, design tokens, routing rules, and operational requirements. Features that bypass the specification to emit or mutate output artefacts directly are prohibited.

**Rationale**: Treating source code as a build artefact of the specification guarantees that user investment accumulates in a durable, technology-independent asset rather than a depreciating codebase.

### II. Specification First

Every platform capability, user workflow, and generator enhancement MUST begin with a formal schema definition at the specification layer before any adapter or generator implementation is written.

**Rationale**: Enforcing schema-first design prevents implementation details from leaking upward into the domain model.

### III. Single Source Of Truth

The canonical Website Specification MUST be the sole authoritative representation of a website. Post-generation manual edits to emitted code or CMS schemas MUST NOT be required for normal operation and MUST be overwritten upon regeneration unless uplifted into the specification.

**Rationale**: Dual sources of truth inevitably drift, breaking deterministic regeneration and invalidating adapter portability.

### IV. Framework-Agnostic Design

The specification schema MUST express layout, page composition, interactivity levels, routing, and design primitives in domain terms without referencing Astro, React, Next.js, Vue, or any frontend framework construct.

**Rationale**: Frontend frameworks churn every few years; domain semantics for web publishing remain stable across decades.

### V. CMS-Agnostic Design

Content types, relationships, field constraints, taxonomies, and localization rules MUST be defined in an abstract content model within the specification without referencing Payload, WordPress post types, ACF field group keys, or WPGraphQL schema conventions.

**Rationale**: Decoupling content modeling from specific CMS internals allows seamless migration to or parallel support for headless CMS alternatives without rewriting the site blueprint.

### VI. Deterministic Generation Over AI Code Generation

Production code, CMS configurations, data-fetching layers, and deployment manifests MUST be produced by deterministic, versioned code generators consuming an approved specification—never by prompting an LLM to emit production source code directly.

**Rationale**: Deterministic compilers guarantee repeatable builds, testable diffs, security auditability, and zero hallucinated runtime defects.

### VII. Human Review Before Generation

The platform MUST present a structured, human-intelligible blueprint (information architecture, content model, design system, and page contracts) for explicit human inspection and approval before executing production generators or provisioning infrastructure.

**Rationale**: Human-in-the-loop sign-off at the specification boundary catches domain misunderstandings cheaply before compute and provisioning resources are expended.

### VIII. Replaceable Adapters

All target technologies—including Astro, Payload CMS, WordPress, ACF, WPGraphQL, edge deployment targets, and LLM providers—MUST be encapsulated behind strict, versioned adapter interfaces with zero cross-adapter leakage.

**Rationale**: Isolating target technologies behind narrow contracts ensures any adapter can be upgraded, swapped, or deprecated in isolation.

### IX. Versionable Specifications

Every Website Specification MUST be serializable as clean, deterministic, diff-friendly text (JSON Schema / YAML / canonical JSON) supporting semantic versioning, cryptographic hashing, branching, rollback, and automated schema migrations.

**Rationale**: Specifications require the same rigor in change tracking, audit history, and rollback safety as mission-critical source code.

### X. Regenerable Websites

Given an identical Website Specification version and generator version, the platform MUST produce byte-for-byte or semantically identical build artefacts across repeated executions, and MUST support re-targeting an existing specification to a newer generator or alternate adapter stack at any time.

**Rationale**: True longevity requires that existing specifications can be recompiled years later against modernized adapters without manual rewrites.

### XI. Separation Of Concerns

The platform architecture MUST enforce hard module boundaries between five distinct layers: (1) Guided & AI-Assisted Authoring, (2) Canonical Specification Model & Validator, (3) Intermediate Representation (IR) Normalizer, (4) Deterministic Target Generators/Adapters, and (5) Release Packaging & Provisioning Orchestration.

**Rationale**: Strict layering ensures changes in authoring UX or AI models never corrupt generators, and changes in target frameworks never corrupt the specification model.

### XII. Vendor Independence

Neither the platform core nor the generated websites MAY depend on proprietary, non-abstracted cloud, hosting, CMS, or AI vendor features that prevent self-hosting or migrating to an alternative provider.

**Rationale**: Vendor lock-in threatens platform survivability and violates the promise of durable digital assets.

### XIII. Open Architecture

The canonical Website Specification schema, adapter contracts, and generator input/output protocols MUST be openly documented, machine-readable, and extensible via well-defined plugin boundaries.

**Rationale**: Open contracts enable independent verification, third-party adapter authoring, and zero-lock-in data portability for users.

### XIV. Automation With Human Oversight

AI agents and automated pipelines MAY propose, enrich, validate, and transform specifications, but irreversible actions—specification publication, schema-breaking migrations, production regeneration, and live deployment—MUST require explicit human authorization or policy-gated approval.

**Rationale**: Combining AI velocity with mandatory human governance prevents cascading automated errors in production environments.

### XV. Explicit Specifications Over Implicit Behaviour

Specifications MUST declare all layout rules, content constraints, fallback states, SEO metadata rules, and data contracts explicitly. Generators MUST NOT rely on undocumented heuristics, hidden defaults, or ambient environment state.

**Rationale**: Implicit defaults create invisible coupling to specific generator implementations and cause subtle regressions when switching adapters.

### XVI. Stage-Exhaustive, Evidence-Driven Authoring Workflow

Every website project MUST be authored through the canonical seven-stage workflow: **Brief → Research → Structure → Design → Build → Review & Approve → Publish**.

- Each stage MUST exhaustively collect and validate concrete, structured specification artefacts so downstream generation has rich, genuine domain input capable of producing a premium website:
  - **Brief**: Site identity, business summary, value proposition, target audiences, and prioritized goals.
  - **Research**: Research sources, notes/transcripts, and evidence-backed findings (with quote verification when assisted by AI).
  - **Structure**: Interactive shaping of the full sitemap (pages, routes, navigation, page purposes/rationales, audience/goal/finding traceability links) AND each page's ordered section plan.
  - **Design**: Brand personality, colour palette, semantic WCAG-verified tokens, typography, spacing, and surface/motion choices.
  - **Build**: Complete, real section copy, list/nested item content, media/CTA bindings, and structured content models with zero unresolved `TODO:` placeholders.
  - **Review & Approve**: Full validation, traceability completeness check, content-hash verification, and named human sign-off.
  - **Publish**: Gated deterministic generation of the approved site and portable release bundle.
- Stage completion MUST be derived strictly from the specification itself—never mocked or toggled independently of the spec's real state.

**Rationale**: Shallow inputs produce generic sites. Exhausting each stage builds traceable, high-signal artefacts that elevate the generated site from boilerplate to a tailored, premium result.

### XVII. Zero Pre-Made Templates & Zero Hardcoded Domain Processes

The product authoring workflow MUST NOT rely on pre-made industry website templates (such as canned `professional-services`, `saas`, `local-business`, `enterprise`, or `contractor` specs), canned business copy, hardcoded industry recipes (`INDUSTRY_RECIPES`), keyword-matched template injectors, or fixed-archetype wizards to fabricate a site.

- Every new project MUST start from a minimal, clean canonical specification scaffold and construct its audiences, research, sitemap, page sections, design system, and content progressively through the seven-stage workflow.
- Complete example specifications (such as `fixtures/reference-project/sitespec.yaml`) MAY exist solely as automated test fixtures and documentation references; they MUST NOT be presented or wired as production site-starter templates.

**Rationale**: Pre-made industry templates and hardcoded recipes leak fictional business copy into real projects, encourage skipping research and information architecture, and create maintenance debt that contradicts specification-first authoring.

### XVIII. Novice-First Studio Clarity & Single Validated Edit Path

The Studio application MUST be designed so a non-technical novice can confidently create, shape, review, and publish a website without editing raw YAML by hand.

- Primary project lifecycle controls—including **New Project** and project switching—MUST be immediately visible in the top-level Studio chrome, never buried inside nested tabs or hidden menus.
- Navigation, stage progress, next-step guidance, and inline editing MUST present one cohesive, honest workflow aligned directly with the seven stages; legacy or simulated tabs MUST NOT compete with or contradict the primary workflow.
- Every Studio mutation to `sitespec.yaml` MUST route through a single validated `SpecEditor` boundary that preserves YAML formatting/comments, enforces schema validation, re-stamps the canonical content hash, checks ETags against concurrent edits, and requires explicit user confirmation before revoking an existing approval.

**Rationale**: If the primary workflow is buried behind developer jargon or fragmented across inconsistent tabs, novices stall or fall back to hand-editing YAML—breaking the promise of a guided specification studio.

## 4. Architectural Principles

1. **Five-Layer Pipeline**: All platform data flow MUST traverse: `Guided & AI-Assisted Authoring (7 Stages) → Canonical Specification (Source of Truth) → Validated Intermediate Representation (IR) → Deterministic Target Adapters → Packaged & Deployed Artefacts`.
2. **Unidirectional Dependency Rule**: Inner layers (Specification Model, `SpecEditor`, and Validators) MUST have zero imports, types, or runtime dependencies on outer layers (Astro, Payload, WordPress, ACF, WPGraphQL, cloud adapters, Studio UI chrome, or LLM SDKs).
3. **Host Platform Isolation**: The Studio application (currently a self-contained local Node.js HTTP server and client UI, or any future web host) serves strictly as the authoring studio, specification workspace manager, live preview host, and release packager; Studio runtime assumptions MUST NOT leak into generated websites.
4. **Contract-Verified Adapters**: Every target adapter (Frontend, CMS, Data Layer, Deployment) MUST declare the specification schema versions and capability flags it supports and MUST fail fast during pre-flight validation if an unsupported capability is requested.
5. **Single Mutation Boundary**: All programmatic edits to an existing `sitespec.yaml` within the Studio MUST flow exclusively through `SpecEditor`; direct `fs.writeFileSync` mutations to `sitespec.yaml` outside initial project creation are prohibited.

## 5. AI Usage Principles

1. **Permitted AI Responsibilities**: AI models MUST be confined to upstream creative, analytical, and structuring tasks within the seven stages:
   - Business brief elicitation and stakeholder questioning
   - Research synthesis with verbatim quote verification against user-provided notes
   - Information architecture, sitemap, and per-page section planning
   - Abstract content modelling and taxonomy design
   - Design token, typography, and visual direction recommendations
   - Structured Website Specification authoring, refinement, and migration assistance
2. **Prohibited AI Responsibilities**: AI models MUST NOT act as the authoritative generator of production source code, CMS configuration scripts, GraphQL schemas, or infrastructure-as-code templates in the primary generation pipeline.
3. **Schema-Constrained & Provenance-Verified AI Output**: Every AI output that proposes specification changes MUST be constrained by strict structured-output schemas, MUST pass deterministic validation before persistence, and for research findings MUST verify supporting quotes against source notes before human acceptance.
4. **Model Agnosticism & BYOK Privacy**: All AI interactions MUST route through a provider-agnostic abstraction layer supporting model swapping, token budgets, structured output validation, deterministic test mocking, and in-memory bring-your-own-key handling (never persisting API keys to disk).

## 6. Specification Governance Principles

1. **Schema Versioning**: The Website Specification meta-schema MUST follow strict Semantic Versioning (`MAJOR.MINOR.PATCH`). Breaking changes to the meta-schema MUST ship with automated, lossless forward-migration transforms and test fixtures.
2. **Immutable Snapshots & Approval Integrity**: Approved specifications MUST carry named sign-off metadata and a verified canonical content hash. Any subsequent mutation MUST require explicit confirmation and MUST revoke approval until re-reviewed.
3. **Multi-Stage Validation**: Every specification MUST pass syntactic validation (Zod / JSON Schema), referential validation (cross-references across pages, components, content types, routes, research evidence, and navigation), and consistency/accessibility validation (including WCAG AA contrast) prior to generation.
4. **Backward-Compatible Evolution**: All historical specification snapshots within a major version MUST remain valid and regenerable without manual intervention.

## 7. Generator Design Principles

1. **Pure Functions of Spec + Config**: Generators MUST operate as pure, deterministic compilers: `generate(specificationSnapshot, adapterConfig) -> ArtifactBundle`. They MUST NOT perform unpinned network calls, read ambient mutable state, or invoke non-deterministic AI completions during code emission.
2. **Idempotency**: Running a generator multiple times against the same specification snapshot MUST yield identical artefact trees and idempotent CMS/deployment state transitions.
3. **Traceability Metadata**: Every generated file, CMS field group, and deployment configuration MUST include machine-readable provenance metadata (specification ID, specification version hash, generator ID, and generator version) and a header warning against manual modification.
4. **Graceful Capability Negotiation**: When a specification utilizes an optional capability not supported by a target adapter, the generator MUST emit a structured diagnostic prior to code emission rather than silently dropping features.

## 8. Extensibility Principles

1. **Pluggable Adapter Matrix**: Adding a new frontend framework (e.g., SvelteKit, Remix, Nuxt), CMS (e.g., Sanity, Payload, Strapi), data layer (e.g., REST, tRPC), or cloud target (e.g., Vercel, AWS, self-hosted Docker) MUST require implementing only the corresponding Adapter interface without modifying the specification meta-schema.
2. **Composable Component Vocabulary**: The specification's section and component vocabulary MUST support versioned extension packs that map abstract domain blocks to adapter-specific component implementations.
3. **Multi-Target Emission**: A single canonical Website Specification MUST be capable of targeting multiple adapter combinations simultaneously (e.g., compiling the same spec to Astro + Payload today and an alternative stack tomorrow).

## 9. Developer Experience & Engineering Discipline Principles

1. **Spec Kit Methodology & Architecture Alignment First**: All platform features and major directional shifts MUST begin with an architecture alignment audit against this Constitution followed by the GitHub Spec Kit workflow (`specify → clarify → plan → tasks → analyze → implement`) before reorganizing or deleting production code.
2. **Branching Discipline**:
   - `main` MUST remain releasable and green at all times.
   - All feature work, architectural refactors, UI reworks, and deprecations MUST be developed on dedicated branches (e.g., `<nnn>-<short-name>`, `feat/<topic>`, or `refactor/<topic>`) and merged into `main` only after passing CI quality gates (`typecheck`, `build`, `test`, `test:browser`).
   - Direct commits to `main` MUST be limited to trivial documentation/housekeeping updates or release version bumps.
3. **Semantic Versioning & Release Discipline**:
   - Platform packages (`@sitespec/core`, CLI, and workspace packages) and the specification schema (`specVersion`) MUST follow Semantic Versioning (`MAJOR.MINOR.PATCH`).
   - Milestone releases MUST be marked with annotated git tags (`vX.Y.Z`), and major subsystem retirements or archives MUST be preceded by a safety-net archival tag (e.g., `pre-<change>-YYYY-MM-DD`) preserving full git history.
4. **Fast Local Feedback Loops**: Specification validation, IR normalization, standalone CLI smoke tests, and generator dry-runs MUST execute locally and in CI in seconds without requiring live CMS instances, cloud accounts, or paid LLM API calls.
5. **Clear Diagnostic Errors**: Schema validators and generators MUST emit actionable, path-addressed diagnostics (e.g., `$.pages[2].sections[0].contentBinding: unknown contentType 'testimonial'`) rather than opaque stack traces.
6. **Inspectable Intermediate States**: Developers MUST be able to inspect the raw specification diff, the normalized IR, and the emitted artefact manifest at every stage of the pipeline via CLI and UI tools.

## 10. Quality Standards

1. **Golden Snapshot & Reference Fixture Testing**: Every generator and adapter MUST maintain golden specification fixtures verifying that known input specifications compile to expected output trees.
2. **Generated Output Verification**: Generated websites MUST pass static type checking, build compilation, accessibility baseline checks (WCAG AA contrast and structure), and schema contract verification before a generator change can be merged.
3. **Standalone & Real-Browser Verification**: CI MUST verify `pnpm typecheck`, `pnpm build` (including standalone `dist/cli/sitespec.js` execution from an external directory), `pnpm test`, and real-browser Playwright E2E coverage (`pnpm test:browser`) on every pull request targeting `main`.
4. **Schema Migration Coverage**: 100% of specification meta-schema migrations MUST have automated round-trip and forward-compatibility unit tests.
5. **Zero-Regression Regeneration**: CI pipelines MUST verify that reference specifications across all supported schema versions continue to compile cleanly on every pull request.

## 11. Non-Negotiable Constraints

The following practices are strictly prohibited across all specifications, plans, and implementations:

1. **NO Direct AI Production Code Generation**: Using LLMs to directly emit production Astro components, CMS plugins, or deployment scripts as the primary generation workflow is forbidden.
2. **NO Tight Coupling to Astro**: The core platform and specification model MUST NOT import Astro packages or assume Astro island architecture, component syntax, or routing conventions.
3. **NO Tight Coupling to WordPress or Payload**: The core platform and specification model MUST NOT assume specific CMS database tables, post/collection internals, or admin UI conventions.
4. **NO Tight Coupling to ACF**: Content modelling in the specification MUST NOT use ACF-specific field group structures, keys, or conditional logic formats.
5. **NO Tight Coupling to WPGraphQL**: Data binding specifications MUST NOT embed WPGraphQL query strings or WordPress-specific GraphQL connection shapes.
6. **NO Tight Coupling to Cloud Providers**: Core platform workflows and specifications MUST NOT hardcode Cloudflare, Vercel, or Netlify bindings outside their respective deployment adapters.
7. **NO Tight Coupling to Single AI Providers**: Prompting, structured output parsing, and research/authoring workflows MUST NOT lock the platform to a single LLM vendor's proprietary SDK features without an adapter abstraction.
8. **NO Framework or CMS Leakage in Spec**: PRs that introduce framework-specific or CMS-specific field names into the canonical Website Specification schema MUST be rejected.
9. **NO Embedded Generator Logic in Specifications**: Specifications MUST remain declarative data documents; embedding executable code, template expressions, or adapter scripts inside specifications is forbidden.
10. **NO Artefact Source-of-Truth Inversion**: Workflows or features that treat generated repositories, live CMS databases, or deployed assets as the canonical source of truth over the Website Specification are forbidden.
11. **NO Pre-Made Templates or Hardcoded Domain Recipes in Product Authoring**: Shipping pre-filled industry website templates, hardcoded domain copy, keyword-matched template injectors, or fixed-archetype wizards as part of the primary site-authoring flow is forbidden.
12. **NO Unvalidated Direct Spec Writes**: Mutating an existing `sitespec.yaml` from the Studio outside `SpecEditor` (bypassing validation, hash re-stamping, ETag conflict detection, or approval-revocation confirmation) is forbidden.
13. **NO Web–CMS Structural Drift**: Every page, navigation item, and layout section created, modified, reordered, or deleted in `sitespec.yaml` MUST stay 100% synchronized between the generated Web frontend and the generated CMS schema/blocks. Emitting or mutating web layout sections without corresponding CMS block/schema parity is forbidden.

## 12. Decision-Making Framework

When evaluating architectural trade-offs, RFCs, dependencies, or feature designs, contributors and reviewers MUST rank options against this ordered priority hierarchy:

1. **Strengthen the Specification as the Source of Truth**: Does this make the specification more expressive, evidence-backed, self-contained, and authoritative?
2. **Maximize Stage-Exhaustive Artefact Richness & Novice Clarity**: Does this help a non-technical user move cleanly through Brief → Research → Structure → Design → Build → Review & Approve → Publish and produce rich artefacts for a premium site?
3. **Increase Portability of Generated Solutions**: Does this make it easier for the user's website to survive a future framework, CMS, or hosting migration?
4. **Reduce Implementation Coupling**: Does this sharpen the boundary between the canonical model and target adapters?
5. **Improve Deterministic Generation**: Does this make builds more repeatable, testable, and predictable?
6. **Preserve Future Adapter Flexibility**: Does this avoid painting future frontend, CMS, or cloud adapters into a corner?
7. **Long-Term Maintainability Over Short-Term Convenience**: When a quick hack introduces hardcoded templates, bypasses `SpecEditor`, or couples the specification to a target stack, it MUST be rejected in favor of a clean abstraction.

Whenever two proposals conflict, the proposal that scores higher on higher-ranked criteria (1 outranking 2, 2 outranking 3, etc.) MUST be chosen.

## 13. Success Criteria

The constitution and platform architecture succeed if and only if:

1. **Novice End-to-End Completion Without Raw YAML or Pre-Made Templates**: A non-technical user can click **New Project**, exhaust all seven stages (Brief → Research → Structure → Design → Build → Review & Approve → Publish), and generate a tailored, premium website with zero pre-made industry templates and zero hand-editing of `sitespec.yaml`.
2. **Zero-Touch Stack Portability**: A complete business website defined in a canonical SiteSpec specification can be compiled to the active stack (Astro + optional Payload CMS + edge configs) and later compiled to an entirely different frontend framework or CMS adapter without modifying the domain specification.
3. **100% Deterministic Rebuild Guarantee**: Deleting all generated code, CMS schemas, and build artefacts and re-running the generator against the versioned specification reproduces a functionally and structurally equivalent production website.
4. **AI Provider Swap in Hours, Not Months**: Switching the underlying LLM provider used for discovery, research synthesis, and specification authoring requires zero changes to the specification schema, validators, or code generators.
5. **Five-to-Ten-Year Specification Longevity**: Specifications authored under `v1.x` remain valid, inspectable, upgradable via automated migrations, and regenerable as implementation technologies evolve over the next 5–10 years.
6. **Content-First Minimal-Friction Authoring & 100% Web–CMS Parity**: Users take the shortest route to supply business intent and content (with SiteSpec auto-deriving default section copy such as Hero banners from the Brief, while keeping Build fields optional for fine-tuning), and every page/section create, edit, reorder, or deletion compiles in 100% sync to both Web and CMS.

## Governance

- **Supremacy**: This Constitution is the supreme architectural and product governance document for SiteSpec. All feature specifications (`spec.md`), implementation plans (`plan.md`), task lists (`tasks.md`), pull requests, and AI agent workflows MUST comply with its principles and non-negotiable constraints.
- **Compliance Verification**: Every implementation plan (`plan.md`) MUST include a **Constitution Check** gate verifying compliance with Sections 1–13 before design or coding proceeds. Any violation of Section 11 (Non-Negotiable Constraints) blocks approval unconditionally.
- **Branching & Release Verification**: Pull requests targeting `main` MUST originate from a feature/refactor branch, pass all automated CI gates (`typecheck`, `build`, `test`, `test:browser`), and update semantic version metadata and tags on milestone releases.
- **Amendment Procedure**: Amendments to this Constitution require:
  1. A documented proposal stating the problem, the exact text diff, and an evaluation against the Section 12 Decision-Making Framework.
  2. Impact analysis across existing specifications, meta-schemas, Studio workflows, and active adapters.
  3. Explicit approval from project maintainers and an accompanying migration plan if any principle is redefined.
- **Versioning Policy**: This Constitution follows Semantic Versioning (`MAJOR.MINOR.PATCH`):
  - `MAJOR`: Backward-incompatible governance changes, removal of a Core Principle, or relaxation of a Non-Negotiable Constraint.
  - `MINOR`: Addition of a new Core Principle, new governance section, or material expansion of normative rules.
  - `PATCH`: Wording clarifications, formatting improvements, or non-semantic refinements.

**Version**: 1.2.0 | **Ratified**: 2026-10-28 | **Last Amended**: 2026-12-16
