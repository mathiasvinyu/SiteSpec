# Feature Specification: Content Hydration & Headless CMS Adapters

**Feature Branch**: `phase5-content-hydration-headless-cms`

**Created**: 2026-11-08

**Status**: Draft

**Input**: User description: "Check phase 5 goals and specify the feature. @ROADMAP.md"

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Realistic Sector-Specific Mock Data Hydration (Priority: P1)

As a site builder, developer, or previewing stakeholder, I want SiteSpec compiler workflows to automatically generate rich, context-aware, sector-specific mock seed data for any declared entities and collections, so that generated static site builds and preview routes render complete, high-fidelity layouts without blank cards, empty collections, or missing slugs.

**Why this priority**: Zero-empty-state hydration transforms bare structural wireframes into fully populated, functional preview applications immediately upon compilation, validating dynamic routes (`/services/[slug]`, `/case-studies/[slug]`, etc.) without requiring external database connections.

**Independent Test**: Can be fully tested by compiling any archetype specification with dynamic collection routes (e.g. accounting, veterinary, SaaS) and verifying that dynamic routes and listing pages render realistic mock data entries with valid fields, slugs, and relational integrity.

**Acceptance Scenarios**:

1. **Given** a specification declaring collections (e.g. `services`, `team`, `case-studies`), **When** the hydration generator runs, **Then** it produces realistic, domain-specific mock records populated with required attributes (titles, slugs, excerpts, author bios, rich text, image references, dates) matching entity schemas.
2. **Given** a dynamic detail route definition such as `/services/[slug]`, **When** the static site compiles, **Then** all mock records generate corresponding static pages with populated content, valid breadcrumbs, and zero 404 or undefined field errors.
3. **Given** a collection with cross-entity relations (e.g. `case-studies` referencing a `service` or `author`), **When** mock data is generated, **Then** foreign references resolve to existing entities with relational consistency.

---

### User Story 2 - Headless CMS Content Model Synchronization (WordPress + ACF + WPGraphQL) (Priority: P2)

As a content architect or CMS developer, I want SiteSpec to automatically emit headless CMS schemas (including Custom Post Types, ACF field groups, and WPGraphQL type configurations) directly from canonical entity models, so that editorial teams can immediately populate and manage content in a familiar CMS interface matching the exact site specification.

**Why this priority**: Headless CMS synchronization bridges specifications to production editorial workflows, ensuring CMS field groups remain in strict synchronization with specification schemas without manual schema replication.

**Independent Test**: Can be tested by running the schema compiler against an entity specification and verifying that the emitted configuration definitions (JSON/PHP definitions for CPTs, ACF field groups, and WPGraphQL queries) faithfully reflect all field types, validations, and relational links.

**Acceptance Scenarios**:

1. **Given** a SiteSpec content model with structured entities and fields, **When** the WordPress/ACF generator executes, **Then** it outputs valid CPT registration definitions and ACF field group export configurations representing all scalar, nested, and relational attributes.
2. **Given** an ACF field group generated from a SiteSpec entity, **When** inspected for GraphQL exposure, **Then** all fields and post types are properly marked with GraphQL single/plural names and enabled for WPGraphQL querying.
3. **Given** relationships between entities (e.g., Post to Author, Case Study to Industry), **When** exported, **Then** bidirectional relational field types are correctly established in the CMS schema.

---

### User Story 3 - Multi-CMS Schema Compatibility (Sanity & Payload CMS) (Priority: P3)

As an enterprise engineer utilizing modern headless CMS engines (Payload CMS or Sanity), I want SiteSpec to output native schema definitions for alternative headless platforms, so that our organization is not locked into a single CMS backend.

**Why this priority**: Extends the platform's multi-adapter promise, empowering teams to choose their headless CMS of choice (TypeScript-native Payload or document-based Sanity) while maintaining the canonical SiteSpec as the single source of truth.

**Independent Test**: Can be tested by compiling entity specifications to Payload collection configs and Sanity schema definitions, verifying schema syntax validity and type safety.

**Acceptance Scenarios**:

1. **Given** canonical SiteSpec content models, **When** compiling with Payload adapter target, **Then** valid TypeScript collection definitions matching Payload schema requirements are emitted.
2. **Given** canonical SiteSpec content models, **When** compiling with Sanity adapter target, **Then** valid Sanity document/object schema declarations are emitted.

---

### Edge Cases

- **Missing or Partial Entity Field Definitions**: If a specification declares an entity with minimal or missing fields, the mock generator must apply intelligent semantic fallbacks based on archetype context rather than throwing a runtime exception.
- **Circular Relational Dependencies**: When entity models contain recursive or cyclic relations (e.g., Parent Service -> Sub-Services -> Parent), mock generators must resolve references cleanly with bounded depth to prevent infinite loops.
- **Unsupported Custom Field Types**: When encountering custom or proprietary field types unknown to a CMS adapter, the adapter must map safely to a generic text/JSON fallback and log an informative warning.
- **Slug Collision in Seed Data**: Automated mock generators must ensure generated slugs within any collection are strictly unique.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: System MUST provide a domain-aware Mock Data Generator that synthesizes complete seed datasets for all collections and entities declared in a SiteSpec.
- **FR-002**: System MUST guarantee zero-empty-state static site compilation, populating all listing pages, summary cards, and dynamic parameterized routes (`[slug]`).
- **FR-003**: System MUST support sector-specific vocabulary and realistic dummy content across primary archetypes (Professional Services, Local Business, Digital/SaaS, and Enterprise).
- **FR-004**: System MUST maintain relational consistency across generated mock entities (e.g. foreign keys, category tags, author assignments).
- **FR-005**: System MUST generate WordPress Custom Post Type (CPT) declarations from canonical entity definitions.
- **FR-006**: System MUST generate Advanced Custom Fields (ACF) field group export configurations (JSON / PHP) representing all schema fields and validation constraints.
- **FR-007**: System MUST generate WPGraphQL configuration mappings and query fragments for all generated CPTs and ACF field groups.
- **FR-008**: System MUST generate native collection schema definitions for Payload CMS.
- **FR-009**: System MUST generate native document schema definitions for Sanity Studio.
- **FR-010**: System MUST provide CLI / compiler programmatic commands or flags to trigger content hydration and headless schema exports.

### Key Entities *(include if feature involves data)*

- **ContentEntityDefinition**: Represents canonical entity models in SiteSpec (name, slug, fields, validation, relationships, display rules).
- **HydratedRecord**: Concrete simulated or populated instance of an entity with realistic domain values, unique slug, and relational identifiers.
- **CMSExportBundle**: Collection of emitted schema artifacts including post type definitions, field configurations, and GraphQL query contracts tailored to a specific CMS adapter target.
- **DataContractMapping**: Definitive mapping between SiteSpec data types (string, markdown, media, number, boolean, reference) and CMS-specific field types.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: 100% of declared collection routes across all 10 factory validation archetype sites compile with realistic mock content and zero missing route parameters or empty state warnings.
- **SC-002**: Generated mock data adheres strictly to entity schemas with 100% relational integrity (no orphan references or broken foreign slugs).
- **SC-003**: Schema generation for WordPress/ACF, Payload CMS, and Sanity executes with zero syntax or compilation errors for all standard SiteSpec entities.
- **SC-004**: Static site generation and build times with full mock data hydration complete in under 15 seconds across all validation archetypes.
- **SC-005**: CMS schema exports contain exact field parity with canonical specification definitions, verified by automated contract tests.

## Assumptions

- Mock data generation runs deterministically (utilizing stable seeding) so test builds and snapshots remain predictable across CI runs.
- Production deployments can opt out of mock data hydration in favor of live CMS query hooks or static ingestion pipelines.
- Headless CMS adapters generate configuration and schema code intended to be ingested by CMS runtime engines (e.g. WP plugins/theme code, Payload config, Sanity schemas) without requiring live CMS network connections during build time.

