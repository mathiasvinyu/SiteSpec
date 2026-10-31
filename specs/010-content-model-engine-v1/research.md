# Research: Content Model Engine v1

## Research Overview

Content Model Engine v1 transforms an approved `BusinessProfile` and `ArchitectureBlueprint` into a technology-independent `ContentModelBlueprint`. To guarantee specification-first integrity, long-term portability, and compliance with the SiteSpec Constitution, this document details the core technical decisions, trade-offs, and rationale for:
1. Canonical Content Modeling & Schema Representation
2. Entity & Field Planning Heuristics
3. Relational Mapping & Foreign Constraints
4. Classification & Taxonomy Architecture
5. Global Settings & Content Reuse Strategy
6. Review, Editing & Validation State Machine
7. Package Architecture & Dependency Boundaries

---

## Architectural Decisions

### 1. Canonical Schema Representation: Zod vs JSON Schema vs TypeScript-First

- **Decision**: Define canonical schemas using **TypeScript + Zod (v3.23+)** in `packages/content-blueprint`, complemented by automated JSON Schema serialization.
- **Rationale**: 
  - Zod provides runtime parsing, static TypeScript type inference, and granular custom validation error paths (e.g., `issues[].path = ['entities', 0, 'fields', 2]`).
  - Zod schemas easily serialize into standard JSON Schema drafts for external consumers, meeting the Constitution's mandate for technology-agnostic portable specifications.
- **Alternatives Considered**:
  - *Pure JSON Schema*: Requires verbose manual writing or separate tooling for TypeScript type safety; cumbersome for custom semantic referential validation.
  - *Pure TypeScript interfaces*: Lack runtime validation and reflection for serialized blueprint files.

### 2. Entity & Field Planning Strategy: Rule-Based Scaffolding with Contextual Enrichment

- **Decision**: Employ a deterministic two-stage pipeline:
  1. *Structural Archetype Analysis*: Analyze page types (`service-detail`, `case-study`, `about`, `blog-post`, `location-detail`) and section intents (`testimonials`, `faq`, `team-grid`, `pricing`, `stats`) from `ArchitectureBlueprint` and core business offerings/attributes from `BusinessProfile`. Map these deterministically to standard entity templates (e.g., `Service`, `TeamMember`, `Testimonial`, `FAQ`, `CaseStudy`, `Location`, `Article`).
  2. *Domain Contextual Enrichment*: Enrich field configurations, validation rules, and specialized attributes based on industry sector (e.g., medical credentials for healthcare, project scope/timeline for construction, pricing tiers and feature flags for SaaS).
- **Rationale**:
  - Deterministic scaffolding guarantees 100% testable, reproducible baseline models offline without network or token costs.
  - Ensures no generic, arbitrary hallucinations occur, while adhering to Constitution Principle VI (Deterministic Generation Over AI Code Generation).
- **Alternatives Considered**:
  - *Single-shot unconstrained LLM prompt*: Produces non-deterministic schemas, hallucinated field names, and inconsistent relational keys that fail validation.

### 3. Canonical Field Type System

- **Decision**: Define a standardized, closed enum of canonical abstract field types:
  - Primitives: `string`, `text` (multiline plain), `rich-text` (structured markdown/blocks), `number`, `boolean`, `date`, `datetime`, `email`, `url`, `phone`
  - Relational: `reference` (pointing to another `ContentEntity`), `taxonomy_reference` (pointing to a `ContentTaxonomy`)
  - Assets: `media` (image/document reference with alt text and focal point metadata)
  - Composites: `object` (nested sub-fields, e.g. Address), `array` (list of primitives or objects), `select` (single/multiple choices from predefined options)
- **Rationale**:
  - Every abstract field type maps cleanly to any modern CMS target (ACF, Sanity, Strapi, Contentful, WordPress) or headless database (Postgres, Prisma) without leaking target implementation semantics.
  - Adheres strictly to Constitution Principle V (CMS-Agnostic Design).
- **Alternatives Considered**:
  - *Direct ACF Field Types*: Violates Constitution (Non-Negotiable Constraint #4 & #8).
  - *Primitive SQL Types*: Too low-level and loses rich domain semantics (e.g., `media`, `rich-text`, `select`).

### 4. Relationship Planning: Explicit Bidirectional Declarations & Cardinality

- **Decision**: Model relationships via an explicit `ContentRelationship` structure:
  - Cardinality: `one-to-one` (`1:1`), `one-to-many` (`1:N`), `many-to-many` (`N:M`).
  - Source Entity & Source Field Key.
  - Target Entity & Optional Inverse Field Key.
  - Referential Integrity Rules: `cascade-delete` vs `restrict` vs `set-null`.
- **Rationale**:
  - Distinguishes unidirectional references from rich bidirectional relationships needed for complex cross-linking (e.g., `Service.team_members` <-> `TeamMember.specialties`).
  - Makes relationship validation straightforward: every `target_entity` must exist in `blueprint.entities`.
- **Alternatives Considered**:
  - *Implicit field-level foreign keys only*: Fails to define inverse navigation and makes UI/data graph traversal ambiguous.

### 5. Taxonomy Planning: Hierarchical vs Flat Classification

- **Decision**: Define `ContentTaxonomy` with:
  - `taxonomy_type`: `hierarchical` (nested categories) or `flat` (tags/badges).
  - `associated_entities`: array of entity names allowed to use this taxonomy.
  - `predefined_terms`: initial seed terms derived from `BusinessProfile` categories/offerings.
  - `allow_user_terms`: boolean indicating open tagging vs closed vocabulary.
- **Rationale**:
  - Accommodates diverse content discovery needs without conflating hierarchical parent-child taxonomies with flat descriptive tags.
  - Compatible with all CMS categorization models without tying to WordPress `wp_term_taxonomy`.

### 6. Global Settings & Content Reuse Strategy

- **Decision**:
  - `GlobalSettings`: Singleton entity capturing sitewide invariants (business details, contact points, location addresses, social media links, default SEO/OpenGraph fallback tags).
  - `ReusableContent`: Explicit block registry identifying content structures reused across multiple pages (e.g., Global Call-to-Action, Testimonial Carousels, Global FAQs). References the source entity and consumption policy.
- **Rationale**:
  - Avoids polluting individual page schemas with duplicated global content.
  - Downstream Astro/WP generators can map `GlobalSettings` to options pages or sitewide config files, and `ReusableContent` to reusable site components.

### 7. Review, Modification & Validation State Machine

- **Decision**: Implement a 4-state review lifecycle for the blueprint:
  - `draft`: Automatically generated; open for edits.
  - `in-review`: Under active stakeholder review.
  - `changes-requested`: Flagged with review comments/revisions.
  - `approved`: Immutable, cryptographically hashed (`spec_hash`), verified by two-tier validation.
- **Validation**:
  - *Syntactic*: Zod parsing.
  - *Semantic*: Graph integrity check ensuring:
    1. All relationship source and target entities exist.
    2. All taxonomy associations link to registered entities.
    3. Reusable content blocks link to valid entities or section types.
    4. Entity names and field keys are unique and follow valid identifier naming rules (`snake_case` or `camelCase`).
- **Rationale**: Fulfills Constitution Principle VII (Human Review Before Generation) and Principle IX (Versionable Specifications).

### 8. Package Architecture

- **Decision**:
  - `packages/content-blueprint`: Canonical schemas, TypeScript interfaces, validators, and serialization utilities.
  - `packages/content-model`: Engine services (`EntityPlanner`, `FieldPlanner`, `RelationshipPlanner`, `TaxonomyPlanner`, `GlobalSettingsPlanner`, `ReusePlanner`, `ContentModelEngine`), review service, and industry archetype fixtures.
- **Rationale**: Preserves clean layering (Constitution Principle XI) and allows downstream consumers to depend solely on blueprint types without pulling in planning engine logic.

