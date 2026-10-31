# Feature Specification: Content Model Engine v1

**Feature Branch**: `content-model-engine-v1`

**Created**: 2026-10-31

**Status**: Draft

**Input**: User description: "Create a specification for Content Model Engine v1. Context: The platform follows a specification-first architecture. The constitution establishes: The Specification Is The Product; SiteSpec is the canonical source of truth; AI assists with specification creation; Human review is required before generation; Deterministic generators consume approved specifications. Capabilities already exist: Business Discovery Engine, Information Architecture Engine, SiteSpec v1, Validation Engine, Astro Generator, WordPress Adapter, ACF Adapter, WPGraphQL Adapter, Build & Deployment Pipeline. The platform can currently transform: Business Description -> Business Profile -> Information Architecture Blueprint. Next objective: generate a structured Content Model Blueprint by analyzing Business Profile and Information Architecture Blueprint. Scope: Content entities, Content fields, Relationships, Taxonomies, Global settings, Reusable content. Non-goals: SiteSpec generation, Astro components, Design systems, Content copy, AI content writing, Frontend implementation. Deliverables: 1. Content Model Blueprint, 2. Entity Planning Engine, 3. Field Planning Engine, 4. Relationship Planning, 5. Taxonomy Planning, 6. Global Settings Model, 7. Content Reuse Strategy, 8. Review Workflow, 9. Package Architecture (packages/content-model, packages/content-blueprint), 10. Testing Strategy."

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Canonical Content Entity & Field Structure Derivation (Priority: P1)

As a content strategist, system architect, or website owner, I want the Content Model Engine to analyze an approved Business Profile and Information Architecture Blueprint to automatically identify and structure appropriate domain content entities (such as Services, Team Members, Testimonials, FAQs, Locations, Case Studies, Articles) with granular, typed fields (e.g., text, rich-text, media references, booleans, dates), so that the website's data schemas precisely reflect business operations and page content intents.

**Why this priority**: Entities and their fields are the fundamental core of any content model. Without structured entities and typing, relationships, taxonomies, and CMS adapter bindings cannot be defined.

**Independent Test**: Can be independently tested by feeding standard `BusinessProfile` and `ArchitectureBlueprint` test fixtures (e.g., a multi-location dental practice, B2B SaaS company, or legal firm) into the entity and field planning engine, and asserting that the resulting blueprint contains complete, valid entity schemas with appropriate typed field sets matching the architectural page sections.

**Acceptance Scenarios**:

1. **Given** an approved `BusinessProfile` and `ArchitectureBlueprint` with service and case study page requirements, **When** the entity and field planning engine executes, **Then** it generates distinct entity definitions (e.g., `Service`, `CaseStudy`) where each entity contains semantically appropriate fields (e.g., title, slug, summary, detailed body, icon, featured image) with strict validation constraints (required/optional, max lengths, formats).
2. **Given** page sections in the architecture blueprint indicating trust proof (e.g., testimonial sliders or client reviews), **When** the engine plans entities, **Then** it produces dedicated entities (e.g., `Testimonial` with author, quote, rating, client company, headshot) rather than flattening them into unmanageable raw text.
3. **Given** identical input profiles and architecture blueprints, **When** generation runs repeatedly under identical configurations, **Then** it produces deterministic, byte-consistent entity and field definitions.

---

### User Story 2 - Inter-Entity Relationship & Association Planning (Priority: P2)

As a content architect, I want the Content Model Engine to analyze connections between domain entities across the architectural journeys and declare explicit, typed associations (One-to-One, One-to-Many, Many-to-Many), so that related content (e.g., Services to Testimonials, Services to Team Members, Locations to Services) is structured for dynamic cross-linking and relational integrity.

**Why this priority**: Modern web platforms rely on relational content models for dynamic navigation, related case studies, author attribution, and location filtering. Isolated entities force duplicative manual data entry and brittle page maintenance.

**Independent Test**: Can be tested independently by evaluating relationship declarations across multi-entity schemas, asserting that bidirectional references, cardinality constraints, and referential target checks (e.g., verifying `Service` references valid `TeamMember` entities) are strictly declared and valid.

**Acceptance Scenarios**:

1. **Given** architectural requirements where services highlight case studies and team leads, **When** relationship planning executes, **Then** it specifies explicit relationship rules (e.g., `Service` -> `TeamMember` [Many-to-Many], `Service` -> `Testimonial` [One-to-Many]) with cardinality, source entity, target entity, and inverse field names.
2. **Given** multi-location business operations where specific services are offered only at certain branches, **When** relationships are evaluated, **Then** the engine defines relational bindings between `Location` and `Service` entities.
3. **Given** all declared relationships in the blueprint, **When** validated against the blueprint schema, **Then** every relationship target points to an existing registered entity with zero circular deadlocks or dangling foreign references.

---

### User Story 3 - Taxonomy & Classification Model Formulation (Priority: P3)

As a site taxonomist and search/discovery strategist, I want the engine to formulate hierarchical and flat taxonomies (such as Service Categories, Industry Verticals, Practice Areas, and Topic Tags) linked to corresponding entities, so that content can be filtered, sorted, searched, and grouped cleanly across archive views and navigational routes.

**Why this priority**: Scalable content architectures require consistent classification axes. Taxonomies allow pages and components to query content clusters without hardcoded entity lists.

**Independent Test**: Can be tested independently by supplying diverse business models (e.g., e-commerce, professional services, corporate newsroom) and verifying that hierarchical categories and flat tags are defined, mapped to appropriate entities, and free from CMS-specific taxonomy syntax.

**Acceptance Scenarios**:

1. **Given** an architecture blueprint with multi-disciplinary service lines, **When** taxonomy planning executes, **Then** it declares structured taxonomy definitions (e.g., `ServiceCategory`, `IndustryType`) with hierarchical support, slugging rules, and target entity associations.
2. **Given** an entity that does not warrant taxonomy grouping (e.g., simple singleton FAQ or global contact modal), **When** taxonomy rules are evaluated, **Then** extraneous classification models are omitted to prevent schema bloat.
3. **Given** generated taxonomies, **When** inspected for implementation neutrality, **Then** taxonomy definitions remain completely abstract without referencing WordPress `wp_term`, ACF taxonomy keys, or specific database column conventions.

---

### User Story 4 - Global Settings, Shared Data & Content Reuse Specification (Priority: P4)

As an enterprise administrator and brand custodian, I want the engine to synthesize a dedicated Global Settings Model (capturing company details, multi-channel contact info, operating locations, social links, legal metadata, and global SEO defaults) alongside a Content Reuse Strategy that flags shared content blocks (e.g., FAQs, trust badges, callouts), so that sitewide information is centrally managed and single-sourced.

**Why this priority**: Websites contain abundant content that does not belong to individual dynamic posts or isolated pages. Centralizing global metadata and identifying reusable content blocks prevents content drift and redundant data entry across pages.

**Independent Test**: Can be tested independently by asserting that the generated blueprint produces a well-structured `GlobalSettings` schema and a manifest of `ReusableContent` units derived from repeated section intents in the architecture blueprint.

**Acceptance Scenarios**:

1. **Given** company metadata and operational footprint in the `BusinessProfile`, **When** the global settings model is generated, **Then** it defines structured global fields for business identity, communication points (phones, emails, physical addresses), social graph handles, and canonical SEO fallback metadata.
2. **Given** recurring architectural sections across multiple pages (e.g., identical FAQ blocks or client logo strips on Home, Services, and Pricing pages), **When** content reuse analysis executes, **Then** it designates these items as `ReusableContent` entities with clear multi-page reference contracts.
3. **Given** global settings definitions, **When** exported, **Then** all fields conform to canonical typing without platform-specific option table assumptions.

---

### User Story 5 - Blueprint Inspection, Interactive Review, and Formal Sign-Off (Priority: P5)

As a product owner, developer, or content strategist, I want to inspect the generated Content Model Blueprint via structured output (or CLI/UI), review entity schemas, field specifications, and relationship graphs, make modifications or refinements, and formally approve the blueprint, so that only human-verified, schema-valid content models proceed to subsequent design and SiteSpec generation.

**Why this priority**: In accordance with Constitution Principle VII (Human Review Before Generation), automated AI proposals must be inspected, audited, and approved by human stakeholders before entering downstream deterministic generation pipelines.

**Independent Test**: Can be tested independently by submitting a generated Content Model Blueprint through the review state machine (`draft` -> `in-review` -> `changes-requested` -> `approved`), applying manual entity/field overrides, re-validating syntactic and semantic integrity, and confirming state transition persistence.

**Acceptance Scenarios**:

1. **Given** a freshly generated Content Model Blueprint, **When** saved by the engine, **Then** its status defaults to `draft` with complete metadata (timestamps, source Business Profile ID/version, source Architecture Blueprint ID/version).
2. **Given** an authorized reviewer inspecting the draft, **When** the reviewer adds an entity, adjusts field constraints (e.g., marks an optional field as mandatory), or modifies a relationship, **Then** the blueprint updates and re-executes semantic validation to ensure zero broken references.
3. **Given** an updated and validated blueprint, **When** the reviewer issues an approval command, **Then** the blueprint transitions to `approved`, creates an immutable revision record, and exposes an exportable canonical format for future consumption.

---

### Edge Cases

- **Empty or Minimal Architecture Inputs**: When an Architecture Blueprint contains only a minimal single-page landing site with no explicit custom post collections, the engine must still generate essential Global Settings and fallback foundational entities without failing or generating empty, corrupted schema trees.
- **Circular or Deeply Nested Relationships**: When entity associations create mutual cross-references (e.g., `Author` writes `CaseStudy` which features `Client` which employs `Author`), the relationship planner must prevent infinite loops in serialization and enforce clear primary vs. inverse association markers.
- **Conflicting Terminology**: When the Business Profile and Architecture Blueprint use differing names for the same underlying concept (e.g., "Solutions" in architecture vs. "Services" in business profile), the engine must reconcile names using deterministic synonym normalization or alias tracking.
- **Complex Hierarchical Taxonomies**: When an industry requires deeply nested multi-level taxonomies (e.g., Medical Speciality -> Sub-speciality -> Treatment Modality), the taxonomy engine must enforce depth limits (max depth 3 by default) to avoid unusable CMS hierarchies.
- **Oversized Field Sprawl**: When a complex business profile suggests dozens of granular properties for a single entity, the field planner must cluster related fields into structured sub-objects or component groups (e.g., `address`, `social_profiles`) rather than producing hundreds of flat, unorganized scalar fields.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: The system MUST accept an approved `BusinessProfile` and `ArchitectureBlueprint` as authoritative inputs and validate their schema compatibility prior to processing.
- **FR-002**: The system MUST synthesize a canonical, implementation-agnostic `ContentModelBlueprint` declaring entities, fields, relationships, taxonomies, global settings, and reusable content blocks.
- **FR-003**: The system MUST provide an **Entity Planning Engine** that determines recommended domain content types based on business offerings, operational models, and architectural page requirements.
- **FR-004**: The system MUST provide a **Field Planning Engine** that generates typed field definitions for each entity, supporting canonical primitive and composite types (`string`, `text`, `rich-text`, `number`, `boolean`, `date`, `datetime`, `media-reference`, `url`, `email`, `select`, `json`).
- **FR-005**: Every field definition MUST support explicit validation and UI intent rules (e.g., `required`, `unique`, `min_length`, `max_length`, `description`, `placeholder`, `default_value`).
- **FR-006**: The system MUST provide a **Relationship Planning Engine** that declares explicit associations between entities with strict cardinality definitions: One-to-One (`1:1`), One-to-Many (`1:N`), and Many-to-Many (`N:M`).
- **FR-007**: Every relationship definition MUST declare the source entity, target entity, foreign field key, cardinality, and whether the reference is mandatory or cascade-restricted.
- **FR-008**: The system MUST provide a **Taxonomy Planning Engine** that identifies categorization schemes (categories, tags, verticals, service types) and associates them with corresponding target entities.
- **FR-009**: The system MUST provide a **Global Settings Model** defining sitewide data entities, including business identity, operating hours, contact channels, physical locations, social profiles, and default SEO/sharing metadata.
- **FR-010**: The system MUST provide a **Content Reuse Strategy Engine** that detects recurring section patterns across architectural pages and designates reusable content units with consumption rules.
- **FR-011**: The system MUST enforce complete technology independence: the `ContentModelBlueprint` MUST NOT contain WordPress post type names, ACF field group keys, SQL column types, WPGraphQL Relay connection structures, or Astro component bindings.
- **FR-012**: The system MUST provide a two-tier validation mechanism comprising:
  1. *Syntactic Validation*: verifying JSON schema compliance, mandatory keys, and type assertions.
  2. *Semantic Validation*: verifying referential integrity (all relationship targets and taxonomy associations reference existing declared entities), absence of orphaned taxonomies, and uniqueness of entity/field identifiers.
- **FR-013**: The system MUST provide an interactive **Review and Mutation Workflow** enabling authorized users to inspect, modify, add, or remove entities, fields, relationships, and taxonomies.
- **FR-014**: The system MUST maintain immutable revision snapshots upon formal blueprint approval (`draft` -> `approved`), recording provenance metadata (input hashes, timestamp, author/agent ID).
- **FR-015**: The codebase MUST structure deliverables across two decoupled packages:
  - `packages/content-blueprint`: Canonical schema definitions, TypeScript interfaces, and validation rules.
  - `packages/content-model`: Generation services, planning engines (entity, field, relationship, taxonomy, globals, reuse), and evaluation algorithms.
- **FR-016**: The system MUST provide deterministic outputs when provided with identical input models and configuration seed parameters.

### Key Entities *(include if feature involves data)*

- **ContentModelBlueprint**: The root canonical document capturing all content modeling decisions for a website. Contains metadata, entities, taxonomies, relationships, global settings, reusable content definitions, and approval status.
- **ContentEntity**: An abstract definition of a distinct content domain model (e.g., `Service`, `TeamMember`, `Testimonial`, `CaseStudy`, `Article`, `FAQ`, `Location`). Declares identity, display names, slug patterns, description, and an ordered list of fields.
- **ContentField**: An individual data attribute within an entity. Declares field identifier, human label, canonical data type, validation rules, help text, and optional default values.
- **ContentRelationship**: A formal relational link between two entities. Declares source entity, target entity, cardinality (`1:1`, `1:N`, `N:M`), inverse relation name, and relational constraints.
- **ContentTaxonomy**: A classification system associated with one or more entities. Supports hierarchical (category-style) or flat (tag-style) structures with predefined or open terms.
- **GlobalSettingsDefinition**: A dedicated schema representing site-wide singleton data (branding, contact details, operating hours, social links, default OpenGraph/SEO parameters).
- **ReusableContentBlock**: A specification of a content structure designed to appear across multiple disparate pages or layouts (e.g., trust signals, common FAQs, global CTAs).

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: 100% of generated Content Model Blueprints pass automated syntactic schema validation and semantic referential integrity checks on initial generation.
- **SC-002**: Generation of a complete Content Model Blueprint from approved Business Profile and Architecture Blueprint fixtures completes in under 5 seconds in automated test environments.
- **SC-003**: The canonical Content Model Blueprint achieves 0% technology leakage—verified by automated linting and negative pattern tests asserting complete absence of WordPress (`post_type`, `wp_`), ACF (`field_`, `group_`), SQL, or GraphQL keywords.
- **SC-004**: 100% of recurring content intents identified in the Architecture Blueprint are correctly designated as either dedicated reusable entities or reusable content blocks.
- **SC-005**: All declared relationships in the generated blueprint resolve to valid existing entities with 0 dangling or unresolvable targets.
- **SC-006**: Human reviewers can inspect, edit field constraints, add custom entities, and successfully execute formal approval via CLI/API workflows in under 3 minutes for a standard multi-page website blueprint.

## Assumptions

- An approved `BusinessProfile` (from Business Discovery Engine) and approved `ArchitectureBlueprint` (from Information Architecture Engine) are provided in valid JSON formats before running Content Model Engine v1.
- In accordance with Constitution Principle V (CMS-Agnostic Design) and Principle XI (Separation of Concerns), downstream CMS mappings (e.g., mapping `ContentEntity` to WordPress CPTs or ACF field groups) belong strictly to downstream adapters (such as `acf-adapter` and `wp-adapter`) and are deliberately excluded from this specification.
- Generative AI assistance utilized during entity, field, or relationship synthesis is constrained by strict schema validation and deterministic normalization fallbacks.
- Multi-language localization semantics will follow standard internationalization tagging on fields and entities, with advanced localization routing deferred to future phases.

