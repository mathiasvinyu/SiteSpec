<!--
Sync Impact Report
- Version change: [CONSTITUTION_VERSION] (template) → 1.0.0
- Modified principles:
  - [PRINCIPLE_1_NAME] → I. The Specification Is The Product
  - [PRINCIPLE_2_NAME] → II. Specification First
  - [PRINCIPLE_3_NAME] → III. Single Source Of Truth
  - [PRINCIPLE_4_NAME] → IV. Framework-Agnostic Design
  - [PRINCIPLE_5_NAME] → V. CMS-Agnostic Design
- Added principles:
  - VI. Deterministic Generation Over AI Code Generation
  - VII. Human Review Before Generation
  - VIII. Replaceable Adapters
  - IX. Versionable Specifications
  - X. Regenerable Websites
  - XI. Separation Of Concerns
  - XII. Vendor Independence
  - XIII. Open Architecture
  - XIV. Automation With Human Oversight
  - XV. Explicit Specifications Over Implicit Behaviour
- Added sections:
  - 1. Mission
  - 2. Vision
  - 3. Foundational Doctrine
  - 4. Architectural Principles
  - 5. AI Usage Principles
  - 6. Specification Governance Principles
  - 7. Generator Design Principles
  - 8. Extensibility Principles
  - 9. Developer Experience Principles
  - 10. Quality Standards
  - 11. Non-Negotiable Constraints
  - 12. Decision-Making Framework
  - 13. Success Criteria
- Removed sections: None (all template slots resolved)
- Templates requiring updates:
  - ✅ .specify/templates/plan-template.md (verified compatible; dynamically references constitution)
  - ✅ .specify/templates/spec-template.md (verified compatible)
  - ✅ .specify/templates/tasks-template.md (verified compatible)
- Follow-up TODOs: None
-->

# SiteSpec Constitution

## 1. Mission

SiteSpec exists to transform how modern websites are conceived, engineered, and maintained by making a structured, canonical **Website Specification**—rather than transient source code—the enduring foundation of every digital web property. The platform empowers users to describe a business, review and refine a structured website blueprint, and deterministically generate a production-ready website that outlives any single framework, CMS, hosting provider, or AI model.

## 2. Vision

Build a specification-first website generation platform where business intent, information architecture, content models, design tokens, and delivery requirements are captured in a portable, human-auditable, machine-validated specification. While the platform application is built with Next.js, follows GitHub Spec Kit methodology, and initially targets **Astro** (frontend), **WordPress** (CMS), **ACF** (custom content modelling), **WPGraphQL** (data layer), and **Cloudflare** (deployment), every target technology is strictly an interchangeable implementation adapter. Over a 5–10 year horizon, as frontend frameworks, CMS platforms, cloud providers, and AI models inevitably evolve, any website on the platform MUST be fully regenerable into new target stacks from its canonical specification alone.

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

The canonical Website Specification MUST capture all domain semantics—site identity, information architecture, page blueprints, component contracts, content models, design tokens, routing rules, and operational requirements. Features that bypass the specification to emit or mutate output artefacts directly are prohibited.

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

Content types, relationships, field constraints, taxonomies, and localization rules MUST be defined in an abstract content model within the specification without referencing WordPress post types, ACF field group keys, or WPGraphQL schema conventions.

**Rationale**: Decoupling content modeling from WordPress and ACF allows seamless migration to or parallel support for headless CMS alternatives without rewriting the site blueprint.

### VI. Deterministic Generation Over AI Code Generation

Production code, CMS configurations, data-fetching layers, and deployment manifests MUST be produced by deterministic, versioned code generators consuming an approved specification—never by prompting an LLM to emit production source code directly.

**Rationale**: Deterministic compilers guarantee repeatable builds, testable diffs, security auditability, and zero hallucinated runtime defects.

### VII. Human Review Before Generation

The platform MUST present a structured, human-intelligible blueprint (information architecture, content model, design system, and page contracts) for explicit human inspection and approval before executing production generators or provisioning infrastructure.

**Rationale**: Human-in-the-loop sign-off at the specification boundary catches domain misunderstandings cheaply before compute and provisioning resources are expended.

### VIII. Replaceable Adapters

All target technologies—initially Astro, WordPress, ACF, WPGraphQL, and Cloudflare, as well as LLM providers—MUST be encapsulated behind strict, versioned adapter interfaces with zero cross-adapter leakage.

**Rationale**: Isolating target technologies behind narrow contracts ensures any adapter can be upgraded, swapped, or deprecated in isolation.

### IX. Versionable Specifications

Every Website Specification MUST be serializable as clean, deterministic, diff-friendly text (JSON Schema / YAML / canonical JSON) supporting semantic versioning, cryptographic hashing, branching, rollback, and automated schema migrations.

**Rationale**: Specifications require the same rigor in change tracking, audit history, and rollback safety as mission-critical source code.

### X. Regenerable Websites

Given an identical Website Specification version and generator version, the platform MUST produce byte-for-byte or semantically identical build artefacts across repeated executions, and MUST support re-targeting an existing specification to a newer generator or alternate adapter stack at any time.

**Rationale**: True longevity requires that existing specifications can be recompiled years later against modernized adapters without manual rewrites.

### XI. Separation Of Concerns

The platform architecture MUST enforce hard module boundaries between five distinct layers: (1) AI-Assisted Authoring & Discovery, (2) Canonical Specification Model & Validator, (3) Intermediate Representation (IR) Normalizer, (4) Deterministic Target Generators/Adapters, and (5) Deployment & Provisioning Orchestration.

**Rationale**: Strict layering ensures changes in AI models never corrupt generators, and changes in target frameworks never corrupt the specification model.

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

## 4. Architectural Principles

1. **Five-Layer Pipeline**: All platform data flow MUST traverse: `Intent & Discovery (AI) → Canonical Specification (Source of Truth) → Validated Intermediate Representation (IR) → Deterministic Target Adapters → Provisioned & Deployed Artefacts`.
2. **Unidirectional Dependency Rule**: Inner layers (Specification Model and Validators) MUST have zero imports, types, or runtime dependencies on outer layers (Astro, WordPress, ACF, WPGraphQL, Cloudflare, Next.js UI, or LLM SDKs).
3. **Host Platform Isolation**: The Next.js platform application serves strictly as the authoring studio, specification registry, orchestration control plane, and preview host; Next.js runtime assumptions MUST NOT leak into generated websites.
4. **Contract-Verified Adapters**: Every target adapter (Frontend, CMS, Data Layer, Deployment) MUST declare the specification schema versions and capability flags it supports and MUST fail fast during pre-flight validation if an unsupported capability is requested.

## 5. AI Usage Principles

1. **Permitted AI Responsibilities**: AI models MUST be confined to upstream creative, analytical, and structuring tasks:
   - Business discovery and stakeholder questioning
   - Market, competitor, and domain research
   - Functional and non-functional requirements generation
   - Information architecture and sitemap synthesis
   - Abstract content modelling and taxonomy design
   - Design token, typography, and layout system recommendations
   - Structured Website Specification authoring, refinement, and migration assistance
2. **Prohibited AI Responsibilities**: AI models MUST NOT act as the authoritative generator of production source code, CMS configuration scripts, GraphQL schemas, or infrastructure-as-code templates in the primary generation pipeline.
3. **Schema-Constrained AI Output**: Every AI output that mutates or proposes a Website Specification MUST be constrained by strict structured-output schemas and MUST pass deterministic schema and semantic validation before being presented or persisted.
4. **Model Agnosticism**: All AI interactions MUST route through a provider-agnostic abstraction layer supporting model swapping, prompt versioning, structured output validation, and deterministic test mocking.

## 6. Specification Governance Principles

1. **Schema Versioning**: The Website Specification meta-schema MUST follow strict Semantic Versioning (`MAJOR.MINOR.PATCH`). Breaking changes to the meta-schema MUST ship with automated, lossless forward-migration transforms and test fixtures.
2. **Immutable Snapshots**: Approved specifications used to trigger a build MUST be stored as immutable, content-addressed snapshots alongside the build metadata.
3. **Two-Tier Validation**: Every specification MUST pass both syntactic validation (JSON Schema / structural types) and semantic validation (referential integrity across pages, components, content types, routes, and navigation trees) prior to generation.
4. **Backward-Compatible Evolution**: All historical specification snapshots within a major version MUST remain valid and regenerable without manual intervention.

## 7. Generator Design Principles

1. **Pure Functions of Spec + Config**: Generators MUST operate as pure, deterministic compilers: `generate(specificationSnapshot, adapterConfig) -> ArtifactBundle`. They MUST NOT perform unpinned network calls, read ambient mutable state, or invoke non-deterministic AI completions during code emission.
2. **Idempotency**: Running a generator multiple times against the same specification snapshot MUST yield identical artefact trees and idempotent CMS/deployment state transitions.
3. **Traceability Metadata**: Every generated file, CMS field group, and deployment configuration MUST include machine-readable provenance metadata (specification ID, specification version hash, generator ID, and generator version) and a header warning against manual modification.
4. **Graceful Capability Negotiation**: When a specification utilizes an optional capability not supported by a target adapter, the generator MUST emit a structured diagnostic prior to code emission rather than silently dropping features.

## 8. Extensibility Principles

1. **Pluggable Adapter Matrix**: Adding a new frontend framework (e.g., SvelteKit, Remix, Nuxt), CMS (e.g., Sanity, Payload, Strapi), data layer (e.g., REST, tRPC), or cloud target (e.g., Vercel, AWS, self-hosted Docker) MUST require implementing only the corresponding Adapter interface without modifying the specification meta-schema.
2. **Composable Component Vocabulary**: The specification's section and component vocabulary MUST support versioned extension packs that map abstract domain blocks to adapter-specific component implementations.
3. **Multi-Target Emission**: A single canonical Website Specification MUST be capable of targeting multiple adapter combinations simultaneously (e.g., compiling the same spec to Astro + WordPress today and an alternative stack tomorrow).

## 9. Developer Experience Principles

1. **Spec Kit Methodology**: All platform features MUST be developed using the GitHub Spec Kit workflow (`specify → clarify → plan → tasks → analyze → implement`), ensuring our own engineering practices mirror our specification-first product philosophy.
2. **Fast Local Feedback Loops**: Specification validation, IR normalization, and generator dry-runs MUST execute locally and in CI in seconds without requiring live WordPress instances, Cloudflare accounts, or paid LLM API calls.
3. **Clear Diagnostic Errors**: Schema validators and generators MUST emit actionable, path-addressed diagnostics (e.g., `$.pages[2].sections[0].contentBinding: unknown contentType 'testimonial'`) rather than opaque stack traces.
4. **Inspectable Intermediate States**: Developers MUST be able to inspect the raw specification diff, the normalized IR, and the emitted artefact manifest at every stage of the pipeline via CLI and UI debugging tools.

## 10. Quality Standards

1. **Golden Snapshot Testing**: Every generator and adapter MUST maintain a comprehensive suite of golden specification fixtures verifying that known input specifications compile to exact, expected output trees.
2. **Generated Output Verification**: Generated websites MUST automatically pass static type checking, linting, build compilation, accessibility baseline checks (WCAG AA structure), and schema contract verification before a generator change can be merged.
3. **Schema Migration Coverage**: 100% of specification meta-schema migrations MUST have automated round-trip and forward-compatibility unit tests.
4. **Zero-Regression Regeneration**: CI pipelines MUST verify that reference specifications across all supported schema versions continue to compile cleanly on every pull request.

## 11. Non-Negotiable Constraints

The following practices are strictly prohibited across all specifications, plans, and implementations:

1. **NO Direct AI Production Code Generation**: Using LLMs to directly emit production Astro components, PHP/WordPress plugins, ACF configurations, or deployment scripts as the primary generation workflow is forbidden.
2. **NO Tight Coupling to Astro**: The core platform and specification model MUST NOT import Astro packages or assume Astro island architecture, component syntax, or routing conventions.
3. **NO Tight Coupling to WordPress**: The core platform and specification model MUST NOT assume WordPress database tables, post/meta structures, PHP hooks, or REST/admin internals.
4. **NO Tight Coupling to ACF**: Content modelling in the specification MUST NOT use ACF-specific field group structures, keys, or conditional logic formats.
5. **NO Tight Coupling to WPGraphQL**: Data binding specifications MUST NOT embed WPGraphQL query strings or Relay/WordPress-specific GraphQL connection shapes.
6. **NO Tight Coupling to Cloud Providers**: Core platform workflows and specifications MUST NOT hardcode Cloudflare-specific bindings, Workers APIs, or proprietary cloud primitives outside the Cloudflare deployment adapter.
7. **NO Tight Coupling to Single AI Providers**: Prompting, structured output parsing, and discovery workflows MUST NOT lock the platform to a single LLM vendor's proprietary SDK features without an adapter fallback.
8. **NO Framework or CMS Leakage in Spec**: PRs that introduce framework-specific or CMS-specific field names into the canonical Website Specification schema MUST be rejected.
9. **NO Embedded Generator Logic in Specifications**: Specifications MUST remain declarative data documents; embedding executable code, template expressions, or adapter scripts inside specifications is forbidden.
10. **NO Artefact Source-of-Truth Inversion**: Workflows or features that treat generated repositories, live WordPress databases, or deployed assets as the canonical source of truth over the Website Specification are forbidden.

## 12. Decision-Making Framework

When evaluating architectural trade-offs, RFCs, dependencies, or feature designs, contributors and reviewers MUST rank options against this ordered priority hierarchy:

1. **Strengthen the Specification as the Source of Truth**: Does this make the specification more expressive, self-contained, and authoritative?
2. **Increase Portability of Generated Solutions**: Does this make it easier for the user's website to survive a future framework, CMS, or hosting migration?
3. **Reduce Implementation Coupling**: Does this sharpen the boundary between the canonical model and target adapters?
4. **Improve Deterministic Generation**: Does this make builds more repeatable, testable, and predictable?
5. **Preserve Future Adapter Flexibility**: Does this avoid painting future frontend, CMS, or cloud adapters into a corner?
6. **Enable Regeneration from Specifications**: Does this preserve or improve the ability to re-compile the entire site cleanly from the spec at any point in the future?
7. **Long-Term Maintainability Over Short-Term Convenience**: When a quick hack couples the specification to Astro, WordPress, ACF, WPGraphQL, or Cloudflare, it MUST be rejected in favor of a clean abstraction.

Whenever two proposals conflict, the proposal that scores higher on higher-ranked criteria (1 outranking 2, 2 outranking 3, etc.) MUST be chosen.

## 13. Success Criteria

The constitution and platform architecture succeed if and only if:

1. **Zero-Touch Stack Portability**: A complete business website defined in a canonical SiteSpec specification can be compiled to the initial stack (Astro + WordPress + ACF + WPGraphQL + Cloudflare) and later compiled to an entirely different frontend framework or CMS adapter without modifying the domain specification.
2. **100% Deterministic Rebuild Guarantee**: Deleting all generated code, CMS schemas, and build artefacts and re-running the generator against the versioned specification reproduces a functionally and structurally equivalent production website.
3. **AI Provider Swap in Hours, Not Months**: Switching the underlying LLM provider used for discovery and specification authoring requires zero changes to the specification schema, validators, or code generators.
4. **Five-to-Ten-Year Specification Longevity**: Specifications authored under `v1.x` remain valid, inspectable, upgradable via automated migrations, and regenerable as implementation technologies evolve over the next 5–10 years.

## Governance

- **Supremacy**: This Constitution is the supreme architectural and product governance document for SiteSpec. All feature specifications (`spec.md`), implementation plans (`plan.md`), task lists (`tasks.md`), pull requests, and AI agent workflows MUST comply with its principles and non-negotiable constraints.
- **Compliance Verification**: Every implementation plan (`plan.md`) MUST include a **Constitution Check** gate verifying compliance with Sections 1–13 before design or coding proceeds. Any violation of Section 11 (Non-Negotiable Constraints) blocks approval unconditionally.
- **Amendment Procedure**: Amendments to this Constitution require:
  1. A documented proposal stating the problem, the exact text diff, and an evaluation against the Section 12 Decision-Making Framework.
  2. Impact analysis across existing specifications, meta-schemas, and active adapters.
  3. Explicit approval from project maintainers and an accompanying migration plan if any principle is redefined.
- **Versioning Policy**: This Constitution follows Semantic Versioning (`MAJOR.MINOR.PATCH`):
  - `MAJOR`: Backward-incompatible governance changes, removal of a Core Principle, or relaxation of a Non-Negotiable Constraint.
  - `MINOR`: Addition of a new Core Principle, new governance section, or material expansion of normative rules.
  - `PATCH`: Wording clarifications, formatting improvements, or non-semantic refinements.

**Version**: 1.0.0 | **Ratified**: 2026-10-28 | **Last Amended**: 2026-10-28
