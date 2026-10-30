# Feature Specification: Information Architecture Engine v1

**Feature Branch**: `information-architecture-engine-v1`

**Created**: 2026-10-30

**Status**: Draft

**Input**: User description: "Create a specification for Information Architecture Engine v1. Context: The platform follows a specification-first architecture. The constitution establishes: The Specification Is The Product; SiteSpec is the canonical source of truth; AI assists with specification creation; Human review is required before generation; Deterministic generators consume approved specifications. Capabilities already exist: SiteSpec v1, Validation Engine, Astro Generator, WordPress Adapter, ACF Adapter, WPGraphQL Adapter, Build & Deployment Pipeline, Business Discovery Engine v1. The platform can currently transform business descriptions into approved Business Profiles. Objective: Design and implement Information Architecture Engine v1 to transform Business Profiles into Information Architecture Blueprints. Scope: Site maps, page definitions, navigation structures, user journeys, content requirements, conversion paths, section planning. Non-goals: Content Models, Design Systems, SiteSpec, Website Code, Deployment Artifacts. Deliverables: 1. Architecture Blueprint Model, 2. Page Planning Engine, 3. Navigation Architecture, 4. User Journey Mapping, 5. Content Planning, 6. Conversion Strategy, 7. Industry Adaptation, 8. Review Workflow, 9. Package Architecture (packages/information-architecture, packages/architecture-blueprint), 10. Testing Strategy."

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Deterministic & Contextual Page & Sitemap Synthesis (Priority: P1)

As a UX designer, digital strategist, or website owner, I want the Information Architecture Engine to analyze an approved Business Profile and automatically generate a coherent, industry-appropriate site map and page hierarchy with defined roles, paths, and parent-child relationships, so that the website's structure directly addresses the business's offerings, locations, and objectives.

**Why this priority**: Page planning and site mapping form the foundational backbone of the Information Architecture Blueprint. Without a coherent page hierarchy, navigation, user journeys, and section planning cannot function.

**Independent Test**: Can be tested independently by feeding standard approved `BusinessProfile` fixtures (e.g., local medical practice, B2B SaaS platform, residential construction firm) into the engine and verifying that the generated page taxonomy matches domain requirements (e.g., dedicated service pages, location hubs, about, testimonials, contact) with proper route slugs, canonical roles, and depth constraints.

**Acceptance Scenarios**:

1. **Given** an approved `BusinessProfile` for a multi-service business, **When** the page planning engine executes, **Then** it produces a structured sitemap containing a Home page, primary offering pages, trust/proof pages, an about page, and contact/conversion endpoints, with explicit parent-child relations and URL paths.
2. **Given** a business profile with multi-location operations, **When** the engine synthesizes the sitemap, **Then** it generates logical location page structures (e.g., top-level locations overview with child location pages) adhering to SEO and UX navigation standards.
3. **Given** identical `BusinessProfile` input, **When** page generation is executed repeatedly under identical engine configuration, **Then** it yields a deterministic, structurally consistent page tree.

---

### User Story 2 - Navigation Architecture & Menu Hierarchy Formulation (Priority: P2)

As an information architect or site visitor persona, I want the engine to formulate balanced, intuitive navigation menus (Primary Navigation, Footer Navigation, and Secondary/Utility Navigation) with clear labels, ordering, and depth limits derived from page priorities, so that visitors can easily find services, evaluate credibility, and reach conversion points.

**Why this priority**: Having pages without an organized navigation taxonomy produces disjointed user experiences. Navigation architecture dictates findability and structural balance across the site.

**Independent Test**: Can be tested independently by evaluating navigation outputs generated for varied page tree sizes (from 5-page micro-sites to 30-page hierarchical sites), asserting that primary menus stay within cognitive load guidelines (e.g., 5–7 top-level items), footer menus cluster logical groupings (Company, Services, Legal, Connect), and secondary/utility navs handle secondary actions.

**Acceptance Scenarios**:

1. **Given** a synthesized page tree, **When** the navigation engine creates menus, **Then** it generates distinct structures for `primary`, `footer`, and optional `utility` / `mobile` menus, assigning each menu item an explicit label, target page reference, ordering index, and hierarchy depth.
2. **Given** a complex page hierarchy exceeding 7 primary pages, **When** the navigation engine evaluates menu balance, **Then** it groups secondary or granular pages into dropdown trees or relegates them to footer navigation to prevent visual clutter.
3. **Given** high-priority conversion targets (e.g., "Book Consultation" or "Request Quote"), **When** the navigation structure is generated, **Then** the primary navigation designates prominent action items (e.g., highlighted CTA menu button).

---

### User Story 3 - User Journey & Conversion Path Mapping (Priority: P3)

As a UX designer and conversion rate strategist, I want the engine to map multi-step user journeys and conversion funnels—connecting persona entry points, decision/evaluation stages, and primary/secondary conversion actions—so that each visitor type has a frictionless, purposeful path from arrival to goal completion.

**Why this priority**: Websites are conversion engines, not passive brochures. Mapping journeys links business objectives to page layout and section intent.

**Independent Test**: Can be tested independently by validating that every target audience persona defined in the `BusinessProfile` has at least one complete, valid user journey through the site (Entry Point -> Consideration/Validation Pages -> Conversion Action) with zero dead ends or unlinked pages.

**Acceptance Scenarios**:

1. **Given** target audience personas and website goals in the `BusinessProfile`, **When** the journey engine runs, **Then** it generates end-to-end journey maps identifying persona, entry page, decision steps, proof milestones, and target conversion action.
2. **Given** primary and secondary business CTAs (e.g., "Book Appointment" vs. "Download Case Study"), **When** the engine establishes conversion paths, **Then** each page in the journey specifies appropriate primary and secondary call-to-action touchpoints.
3. **Given** a multi-service business, **When** the journey transitions from discovery to contact, **Then** the funnel maintains intent continuity (e.g., pre-populating service interest or directing to relevant service-specific contact paths).

---

### User Story 4 - Page-Level Section Planning & Content Intent Specification (Priority: P4)

As a content strategist and downstream engine consumer, I want each page in the blueprint to specify structured section requirements and content intents (e.g., Hero, Value Proposition, Proof/Testimonials, Service Breakdown, Process, FAQ, Closing CTA) without dictating design systems, component code, or final copy, so that downstream Content Model and SiteSpec engines know exactly what information each page must convey.

**Why this priority**: Connects macro-architecture (pages and menus) with micro-architecture (section structure and intent). This provides the structural bridge required for future Content Model and SiteSpec generation.

**Independent Test**: Can be tested independently by checking that every page in the generated blueprint possesses an ordered array of sections, where each section specifies purpose, required content elements, trust mechanisms, and CTA requirements, strictly free from framework or CSS markup.

**Acceptance Scenarios**:

1. **Given** a designated page type (e.g., Home Page, Service Detail Page, About Page), **When** section planning executes, **Then** it populates an ordered sequence of section blueprints describing functional intent, content blocks, and narrative flow.
2. **Given** business goals prioritizing trust and social proof, **When** section planning outlines a decision page, **Then** it systematically embeds verification blocks (case studies, client logos, accreditations, or testimonials) before conversion sections.
3. **Given** generated section requirements, **When** validated against constitutional constraints, **Then** the section definitions contain zero UI framework code, CSS classes, HTML tags, or Astro/WordPress-specific constructs.

---

### User Story 5 - Blueprint Inspection, Interactive Human Review, and Approval (Priority: P5)

As a product architect, UX designer, or business consultant, I want to review the generated Information Architecture Blueprint, inspect the site map, menus, and journeys, make structural edits or additions, and formally approve the blueprint, so that downstream generation steps only consume verified human-approved architectural assets.

**Why this priority**: Upholds the constitutional doctrine of "Human Review Before Generation". Ensures humans maintain strategic authority over the website's structure before technical schemas are synthesized.

**Independent Test**: Can be tested independently by loading an unapproved blueprint, executing mutation commands (e.g., add page, rename menu item, reorder sections, alter primary CTA), running validation, and executing a formal approval transition that seals the blueprint into an immutable state.

**Acceptance Scenarios**:

1. **Given** a generated Architecture Blueprint in `draft` status, **When** presented for review, **Then** the blueprint provides a structured summary of all pages, navigation trees, personas, journeys, and conversion paths.
2. **Given** human feedback or manual adjustments, **When** a reviewer alters page slugs, adds custom sections, or modifies navigation labels, **Then** the engine applies updates, runs referential integrity validation, and marks updated nodes as human-verified.
3. **Given** an architect approves the finalized blueprint, **When** the approval action is triggered, **Then** the blueprint status changes to `approved`, stamping approval metadata (author, timestamp, version hash) and preventing accidental automated overwrites.

---

### Edge Cases

- **Ultra-Minimal Business Profiles**: When a Business Profile has very lean data (e.g., only one service, no physical address, single audience), the engine must synthesize a clean, balanced micro-site architecture (e.g., 3–4 focused pages or a comprehensive single-page structure with anchored sections) rather than generating empty or redundant stub pages.
- **Large Multi-Service / Multi-Location Enterprises**: When a Business Profile contains dozens of services and locations, the engine must avoid flat sitemaps and shallow navigation clutter by establishing structured categorization, regional clustering, and multi-tier navigation menus without exceeding cognitive navigation limits.
- **E-Commerce vs. Lead Generation Dichotomy**: When a business combines direct transactional sales with high-touch consultation, the engine must separate transactional paths (product browsing, cart, checkout) from inquiry paths without confusing primary CTAs.
- **Orphaned Pages Prevention**: If a page is created during custom human editing or AI inference, the engine's referential validator must catch any page not reachable via primary, footer, utility, or contextual in-page navigation links.
- **Circular User Journeys**: User journey mapping must be protected against infinite redirection loops or dead-end flows that never offer a path to conversion or site exit.
- **Contradictory Navigation Labels**: When page titles or menu labels collision-detect or duplicate (e.g., two items called "Services" at different depths), the engine must enforce unique, contextual naming (e.g., "Residential Services" vs "Commercial Services").

## Requirements *(mandatory)*

### Functional Requirements

#### 1. Canonical Blueprint Data Model (`packages/architecture-blueprint`)
- **FR-001**: System MUST define a canonical, framework-agnostic, and CMS-agnostic `ArchitectureBlueprint` schema adhering to SiteSpec constitutional principles.
- **FR-002**: The `ArchitectureBlueprint` schema MUST capture:
  - Blueprint metadata (id, version, status, source `BusinessProfile` reference, timestamps, approval audit record).
  - Page inventory and site map hierarchy (routes, page types, parent-child relationships, meta intent).
  - Navigation menus (Primary, Footer, Secondary/Utility, Mobile) with hierarchical menu items, labels, and target bindings.
  - User journeys mapping personas through entry points, decision steps, proof touchpoints, and conversion endpoints.
  - Conversion strategy specifying primary/secondary CTAs, lead capture mechanisms, and funnel goals.
  - Page-level section blueprints declaring functional purpose, content requirements, and narrative order.
- **FR-003**: The blueprint schema MUST be strictly decoupled from UI components, CSS styling, HTML markup, CMS post types, ACF schemas, Astro syntax, and database schemas.
- **FR-004**: System MUST serialize the blueprint as deterministic, versionable JSON/YAML supporting cryptographic integrity hashing and semantic diffing.

#### 2. Page & Sitemap Planning Engine (`packages/information-architecture`)
- **FR-005**: System MUST provide an analysis service that inspects an approved `BusinessProfile` and determines the recommended page list and hierarchy.
- **FR-006**: System MUST support standard page archetypes including: Home, About, Service Directory, Service Detail, Industry/Solution, Testimonials/Reviews, Case Studies/Portfolio, Locations Hub, Location Detail, Blog/Resources Hub, Resource Detail, FAQ, Contact, and Privacy/Legal.
- **FR-007**: System MUST automatically generate semantic URL paths (`slug` and `path`) enforcing clean, SEO-friendly routing conventions.
- **FR-008**: System MUST determine appropriate depth limits (maximum recommended depth of 3 levels: Root → Category → Detail) to ensure optimal user experience and search indexability.

#### 3. Navigation Architecture
- **FR-009**: System MUST automatically synthesize balanced navigation structures containing at minimum `primary` and `footer` menus, and optionally `utility` and `mobile` variants.
- **FR-010**: System MUST enforce cognitive limit guardrails on Primary Navigation (recommended 5–7 top-level navigation items).
- **FR-011**: System MUST categorize footer links into logical thematic clusters (e.g., Solutions/Services, Company, Resources, Legal, Contact/Social).
- **FR-012**: System MUST allow prominent CTA button placement in primary navigation linked to the primary website conversion goal.

#### 4. User Journey & Conversion Mapping
- **FR-013**: System MUST synthesize explicit user journey paths for each distinct target audience persona defined in the `BusinessProfile`.
- **FR-014**: Each user journey MUST define: Journey Name, Target Persona, Starting Entry Point (e.g., organic search landing, direct homepage, paid campaign page), Path Steps (ordered sequence of page visits), Key Questions Answered, and Terminal Conversion Goal.
- **FR-015**: System MUST verify that every synthesized page participates in at least one user journey or discovery pathway.
- **FR-016**: System MUST define primary and secondary conversion actions per page archetype, aligning with the overarching conversion strategy of the business.

#### 5. Section Planning & Content Requirements
- **FR-017**: System MUST generate an ordered sequence of section plans for every page in the blueprint.
- **FR-018**: Each section plan MUST define: Section Key, Functional Archetype (e.g., Hero, ValueProposition, OfferingsGrid, SocialProof, ProcessWorkflow, FAQAccordion, ConversionCTA), Content Requirements (required text/data intents), and Call-To-Action binding.
- **FR-019**: Section plans MUST express structural and communicative intent rather than visual design layout or implementation code.

#### 6. Industry Adaptation Strategies
- **FR-020**: System MUST include industry-specific architecture heuristics for major business categories, including at minimum:
  - **Professional Services** (emphasis on expertise, case studies, partner profiles, consultation booking).
  - **Healthcare & Medical** (emphasis on treatments, practitioner credentials, patient intake, clinic locations, insurance/compliance).
  - **Legal** (practice areas, attorney bios, case results, confidential consultation intake).
  - **B2B SaaS / Technology** (product features, solutions by industry/role, pricing/plans, documentation/resources, product demo/free trial conversion).
  - **Construction & Home Services** (service areas/locations, emergency contact, past projects gallery, license/insurance trust signals, quote estimation).
  - **Education & Training** (courses/programs, curriculum breakdown, admissions process, certifications, student stories, enrollment CTA).
  - **Ecommerce / Retail** (category catalog, product showcase, trust/shipping guarantees, customer reviews, checkout funnel).
- **FR-021**: The engine MUST dynamically apply the corresponding industry heuristic based on the `BusinessProfile` industry classification.

#### 7. Review, Modification & Approval Workflow
- **FR-022**: System MUST provide review services that validate the blueprint against referential integrity rules (no dangling routes, no broken menu links, all journeys resolvable).
- **FR-023**: System MUST provide mutation functions enabling human users to:
  - Add, edit, reorder, or delete pages.
  - Modify menu structures, labels, and hierarchy.
  - Adjust section orders and section content requirements.
  - Redefine user journeys and conversion goals.
- **FR-024**: System MUST track human overrides, tagging edited entities with verification flags so that subsequent automated refiners do not overwrite human decisions.
- **FR-025**: System MUST provide a formal approval transition (`draft` → `in_review` → `approved`) that locks the blueprint version and records the approving identity and timestamp.

#### 8. Modular Package Architecture
- **FR-026**: System MUST organize functionality across two dedicated packages in the workspace monorepo:
  - `packages/architecture-blueprint`: Canonical schemas, validation rules, type definitions, and serialization utilities.
  - `packages/information-architecture`: Analysis services, page synthesis engine, navigation generator, journey mapper, section planner, and review orchestrator.
- **FR-027**: AI model interactions in `packages/information-architecture` MUST route through provider-agnostic abstractions, ensuring all prompt execution is testable with deterministic mocks and offline golden tests.

### Key Entities

- **ArchitectureBlueprint**: The root canonical container. Holds metadata, site structure settings, pages, navigation menus, user journeys, conversion strategies, and approval records.
- **PageDefinition**: Represents a planned website page. Includes unique ID, path/slug, title, page archetype (e.g., `HOME`, `SERVICE_DETAIL`, `CONTACT`), parent page ID, SEO metadata intent, and ordered list of section plans.
- **NavigationMenu**: A named navigation menu (`PRIMARY`, `FOOTER`, `UTILITY`, `MOBILE`) containing an ordered hierarchy of `NavigationItem` nodes.
- **NavigationItem**: A single menu entry with display label, target page ID or URL reference, children items, and display priority/type (standard link, dropdown parent, button CTA).
- **UserJourney**: A structured scenario describing how a persona traverses the website. Contains persona reference, intent/motivation, entry page ID, sequence of journey step page IDs, validation milestones, and target conversion action.
- **ConversionStrategy**: Defines site-wide and page-specific conversion expectations. Contains primary conversion goals (e.g., demo request, phone call, contact form, checkout), secondary micro-conversions (e.g., newsletter signup, brochure download), and lead routing intent.
- **SectionPlan**: A structural building block within a `PageDefinition`. Specifies section key, archetype, functional purpose, required informational elements, social proof requirements, and conversion interaction.
- **BlueprintAudit**: Historical log recording the blueprint's provenance, source `BusinessProfile` version hash, generator version, review comments, and sign-off approval state.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: 100% of generated `ArchitectureBlueprint` instances from approved `BusinessProfile` inputs pass strict structural schema validation and referential integrity checks (zero broken menu links, zero missing parent pages, zero unreachable pages).
- **SC-002**: Page generation deterministically produces complete, industry-tailored site architectures for all 7 standard industry archetypes in under 3 seconds in automated execution.
- **SC-003**: Navigation synthesis automatically generates balanced Primary Navigation structures with no more than 7 top-level menu items across all standard test cases.
- **SC-004**: Every target persona identified in the input `BusinessProfile` has at least one complete, continuous user journey mapped to a primary or secondary conversion goal.
- **SC-005**: 100% compliance with constitutional constraints: zero leakage of frontend framework (Astro/React), CMS (WordPress/ACF), or styling (CSS/Tailwind) constructs within the blueprint schema or engine outputs.
- **SC-006**: The generated `ArchitectureBlueprint` provides 100% of the structural inputs required by downstream Content Model and SiteSpec generation engines without requiring manual architectural back-filling.
- **SC-007**: Human review workflows allow complete inspection, editing, and official approval state transition with full provenance audit logging.

## Assumptions

- **Preceding Pipeline Dependency**: The Information Architecture Engine assumes an approved, schema-valid `BusinessProfile` (produced by `packages/business-discovery` or external fixture) is provided as input.
- **Technology Independence**: The Architecture Blueprint does not contain component templates, CSS styling, HTML markup, database relations, or CMS settings. These are handled downstream by Content Model Engine, Design System Engine, and SiteSpec Generator.
- **Deterministic Synthesis with AI Augmentation**: The engine uses deterministic structural heuristics and industry templates as the core scaffolding, with AI assistance utilized strictly for contextual reasoning (e.g., interpreting specialized niche offerings, framing persona motivations) under strict structured-output validation.
- **Monorepo Structure**: Implementation will reside cleanly within `packages/architecture-blueprint` (domain models and validation) and `packages/information-architecture` (engine and transformation services).
- **Extensible Industry Archetypes**: While v1 defines 7 core industry presets, the pattern matching and page generation rules are architected to allow adding additional industry archetypes without altering the core schema.

