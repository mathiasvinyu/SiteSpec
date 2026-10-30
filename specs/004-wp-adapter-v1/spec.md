# Feature Specification: WordPress Adapter v1

**Feature Branch**: `phase3-wp-headless-cms-integration`

**Created**: 2026-10-29

**Status**: Draft

**Input**: User description: "Create a specification for WordPress Adapter v1. The project follows a specification-first architecture where SiteSpec is the canonical source of truth and WordPress is an implementation adapter. The adapter transforms SiteSpec content definitions into WordPress-native structures (CPTs, Taxonomies, Menus, Global Settings) while preserving SiteSpec as the source of truth. Scope for v1: structure only (no ACF, WPGraphQL, content population, user management, or deployment)."

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Deterministic Custom Post Type & Taxonomy Generation (Priority: P1)

As a content architect or platform engineer, I want the WordPress Adapter to transform abstract SiteSpec entity and taxonomy definitions into valid, deterministic WordPress registration definitions so that WordPress custom post types (CPTs) and taxonomies mirror the SiteSpec information model exactly without manual setup in the WordPress admin.

**Why this priority**: Entities and taxonomies are the foundational content building blocks. Generating native CPTs and taxonomies establishes WordPress as a headless content repository completely subordinate to SiteSpec.

**Independent Test**: Can be tested by providing a SiteSpec with multiple entities (e.g. `services`, `team`, `testimonials`) and custom taxonomies (e.g. `department`, `service-category`), running the adapter, and verifying that the emitted WordPress artifact contains syntactically valid registration code/configuration with exact labels, slugs, hierarchical settings, and taxonomy associations.

**Acceptance Scenarios**:

1. **Given** a validated SiteSpec with entities declaring labels, slugs, hierarchical options, and archive settings, **When** the WordPress Adapter executes, **Then** it produces deterministic WordPress registration artifacts (e.g. standard PHP registration code or WordPress-native JSON configuration) registering each entity as a Custom Post Type with matching properties.
2. **Given** a SiteSpec declaring taxonomies linked to specific entities (standard categories, tags, or custom taxonomies), **When** the WordPress Adapter executes, **Then** it generates taxonomy registration definitions associating each taxonomy strictly with its specified CPTs.
3. **Given** identical input SiteSpec data, **When** the adapter executes multiple times, **Then** the output is byte-for-byte identical.

---

### User Story 2 - Navigation Structure & Menu Definitions (Priority: P2)

As a site manager, I want SiteSpec navigation trees (primary header, utility/secondary menus, footer columns) to be compiled into native WordPress navigation menu definitions so that menu hierarchies and canonical targets match the website specification.

**Why this priority**: Navigation structure coordinates how content is organized and surfaced to visitors. Compiling menus into WordPress ensures headless queries or CMS editors work with the intended site architecture.

**Independent Test**: Can be tested by defining multi-level navigation trees in SiteSpec, executing the adapter, and inspecting the generated menu definitions to confirm all menu locations, items, parent-child relationships, and target slugs match the specification.

**Acceptance Scenarios**:

1. **Given** a SiteSpec with declared navigation menus (`primaryHeader`, `footer`, `secondaryHeader`), **When** the adapter runs, **Then** it produces WordPress navigation location registrations and corresponding menu item trees.
2. **Given** nested navigation items with child links, **When** the adapter generates menus, **Then** the menu hierarchy retains parent-child relationships and ordering defined in the specification.

---

### User Story 3 - Global Settings & Site Identity Generation (Priority: P3)

As a website administrator, I want global site metadata, business details, locations, social links, and configuration defined in SiteSpec to be transformed into WordPress global settings definitions so that core WordPress options align with SiteSpec without requiring ACF.

**Why this priority**: Keeps foundational site settings in sync with SiteSpec, eliminating manual configuration drift in the CMS.

**Independent Test**: Can be tested by specifying site identity and global configuration in SiteSpec, running the adapter, and verifying that generated option mappings correspond to standard WordPress settings keys and options schemas.

**Acceptance Scenarios**:

1. **Given** site identity in SiteSpec (name, tagline, locale), **When** the adapter compiles global settings, **Then** it emits option definitions corresponding to WordPress core options (`blogname`, `blogdescription`, `WPLANG`, etc.).
2. **Given** global business details (locations, contact info, social links), **When** compiled, **Then** the adapter emits structured option registrations (`register_setting` with JSON schema validation and REST exposure) without depending on ACF.

---

### User Story 4 - Content Relationship Modeling without ACF (Priority: P4)

As a content architect, I want entity relationships defined in SiteSpec (one-to-many, many-to-many, parent-child) to map deterministically to WordPress-native structural patterns so that relationship intent is preserved without relying on external plugins like ACF.

**Why this priority**: Core WordPress possesses native relationship mechanisms (hierarchical post parents, object-to-term taxonomy links, post-to-post ID meta references). Establishing these natively in v1 ensures WordPress remains a pure, decoupled implementation adapter.

**Independent Test**: Can be tested by defining parent-child entities, category-based relationships, and entity reference fields in SiteSpec, generating the WordPress code, and verifying that native post parent, taxonomy, and rest-exposed post meta relationships are registered.

**Acceptance Scenarios**:

1. **Given** a parent-child relationship between entities of the same type, **When** generated, **Then** the CPT is registered with `hierarchical: true` and post attributes support.
2. **Given** a many-to-many relationship expressed via classification, **When** generated, **Then** native WordPress taxonomy links are created across the associated CPTs.
3. **Given** a cross-entity reference (one-to-many / entity-to-entity), **When** generated, **Then** the adapter registers a sanitized post meta definition with REST schema validation and object type references.

---

### User Story 5 - Provenance Tracking, Anti-Tampering & Idempotent Regeneration (Priority: P5)

As a platform auditor or developer, I want all generated WordPress artifacts to include explicit provenance headers, version hashes, and warnings against manual edits, and support idempotent regeneration so that teams recognize WordPress as a derived, subordinate artifact and updates never cause source-of-truth drift.

**Why this priority**: Directly enforces the core doctrine: "The Specification Is The Product", "CMS platforms are implementation adapters", and "No generated CMS configuration may become the source of truth."

**Independent Test**: Can be tested by inspecting all output files emitted by the adapter, asserting standard provenance banners, modifying a SiteSpec definition, re-running the adapter, and verifying clean overwriting without orphaned configurations.

**Acceptance Scenarios**:

1. **Given** any generated WordPress configuration or code file, **When** opened, **Then** the header contains clear provenance metadata (SiteSpec version, hash, generator version, generation timestamp, and warning against manual modification).
2. **Given** an updated SiteSpec snapshot, **When** the adapter is re-run, **Then** all registration artifacts are regenerated idempotently, replacing obsolete definitions.

---

### Edge Cases

- **Reserved WordPress Post Types & Taxonomies**: How does the adapter handle SiteSpec entity names that collide with WordPress built-in types (e.g. `post`, `page`, `attachment`, `revision`, `nav_menu_item`, `category`, `tag`, `action`)? The adapter MUST detect and reject collisions with actionable diagnostics or deterministically alias them using an explicit, configurable namespace/prefix strategy (e.g., `sitespec_post`).
- **Slug Length and Character Constraints**: WordPress post type keys are strictly limited to 20 alphanumeric/underscore characters; taxonomy keys are limited to 32 characters. If a SiteSpec entity key exceeds this limit, how does the adapter respond? The adapter MUST validate and enforce WordPress slug constraints during pre-flight mapping, emitting clear errors if a slug is invalid or exceeds the length limit.
- **Hierarchical vs Flat Taxonomies & Post Types**: How does the adapter handle taxonomy relationships when an entity is hierarchical (like pages) vs flat (like posts)? The adapter MUST explicitly map the `hierarchical` boolean flag to both the post type and taxonomy arguments.
- **Standard Taxonomies vs Custom Taxonomies**: When a SiteSpec entity requests standard WordPress `category` or `post_tag`, how does the adapter handle registration? The adapter MUST attach the existing taxonomy using `register_taxonomy_for_object_type` rather than re-registering core taxonomies.
- **Empty Entities / Minimal Specs**: What if a SiteSpec defines no custom entities or no custom taxonomies (only pages)? The adapter MUST succeed cleanly, generating only standard settings, navigation, and core structural registrations without crashing.
- **Dangling Taxonomy Associations**: What if a taxonomy in SiteSpec references an entity ID that is not defined in the specification? Pre-flight validation MUST fail before generation with an explicit referential integrity diagnostic.

## Requirements *(mandatory)*

### Functional Requirements

#### 1. Adapter Architecture & Contract Boundaries
- **FR-001**: The system MUST implement the WordPress Adapter as a dedicated, decoupled package (`packages/wordpress-adapter`).
- **FR-002**: The adapter MUST accept as primary input a validated SiteSpec v1 document object.
- **FR-003**: The adapter MUST operate as a pure, deterministic compiler: `generateWordPressArtifacts(spec, options) -> ArtifactBundle` with zero unpinned network calls, database connections, or AI completions during code emission.
- **FR-004**: The adapter MUST output pure WordPress-native registration artifacts (a stand-alone drop-in WordPress plugin / mu-plugin containing clean PHP registration hooks and structured configuration manifests) that WordPress core executes directly without external build tools.
- **FR-005**: The adapter MUST NOT depend on or output ACF field groups, WPGraphQL schemas, content records/posts, or user accounts in v1.
- **FR-006**: Every generated file MUST contain standard provenance metadata (source SiteSpec ID, hash, adapter version, timestamp, anti-tampering notice).

#### 2. Concept Mapping Layer
- **FR-007**: The adapter MUST maintain an explicit, deterministic mapping strategy:
  - SiteSpec `entity` → WordPress Custom Post Type (CPT)
  - SiteSpec `taxonomy` → WordPress Taxonomy (or built-in `category` / `post_tag`)
  - SiteSpec `navigation` → WordPress Navigation Menu & Locations (`register_nav_menus`)
  - SiteSpec `site` / `metadata` → WordPress Core Settings / Options (`register_setting`)
  - SiteSpec `relationships` → WordPress Native Hierarchy, Taxonomy Links, and Post Meta
- **FR-008**: The adapter MUST enforce bidirectional traceability between SiteSpec identifiers and WordPress keys via an internal symbol dictionary.

#### 3. Custom Post Type Generation
- **FR-009**: The adapter MUST generate CPT registration definitions adhering to WordPress `register_post_type` conventions.
- **FR-010**: For each entity, the adapter MUST generate complete, localized/human-readable labels (singular name, plural name, menu name, add new item, edit item, view item, search items, not found).
- **FR-011**: For each entity, the adapter MUST configure slug rewrite rules matching SiteSpec routing definitions.
- **FR-012**: The adapter MUST map entity hierarchical support (true/false) to WordPress CPT `hierarchical` arguments and `'page-attributes'` support.
- **FR-013**: The adapter MUST map entity archive support (true/false, or custom archive slug) to WordPress `has_archive`.
- **FR-014**: The adapter MUST configure visibility and headless exposure flags deterministically: `public: true`, `show_ui: true`, `show_in_menu: true`, `show_in_rest: true` (ensuring REST API accessibility for headless operations).
- **FR-015**: The adapter MUST validate that CPT keys do not exceed 20 characters and do not collide with WordPress core reserved names.

#### 4. Taxonomy Generation
- **FR-016**: The adapter MUST generate taxonomy registration definitions adhering to WordPress `register_taxonomy` conventions.
- **FR-017**: The adapter MUST support three taxonomy categories:
  - Built-in categories (mapped to WordPress `category`)
  - Built-in tags (mapped to WordPress `post_tag`)
  - Custom taxonomies (mapped to custom taxonomy keys, e.g. `service-category`, `industry`)
- **FR-018**: The adapter MUST associate each taxonomy strictly with its declared entity post types (using `register_taxonomy` object types or `register_taxonomy_for_object_type`).
- **FR-019**: The adapter MUST map taxonomy `hierarchical` settings (`true` for category-style, `false` for tag-style).
- **FR-020**: The adapter MUST generate complete label sets for all taxonomies.
- **FR-021**: The adapter MUST enable REST API support (`show_in_rest: true`) for all generated taxonomies.
- **FR-022**: The adapter MUST validate taxonomy keys against WordPress length limits (maximum 32 characters) and reserved taxonomy names.

#### 5. Navigation Structure Generation
- **FR-023**: The adapter MUST generate WordPress menu location registrations (`register_nav_menus`) corresponding to SiteSpec navigation areas (`primaryHeader`, `footer`, `secondaryHeader`, and any utility menus).
- **FR-024**: The adapter MUST emit deterministic menu construction definitions detailing menu items, titles, target URLs/slugs, ordering, and parent-child hierarchy compatible with WordPress navigation management.

#### 6. Global Site Settings Model
- **FR-025**: The adapter MUST emit global settings definitions that map SiteSpec site identity (`name`, `tagline`, `locale`) to core WordPress options (`blogname`, `blogdescription`, `WPLANG`).
- **FR-026**: The adapter MUST emit structured option registrations (`register_setting`) with schema validation and `show_in_rest: true` for global business details (company information, locations, social links, contact details) without relying on ACF.
- **FR-027**: The adapter MUST emit permalink and reading configuration defaults aligned with SiteSpec routing rules.

#### 7. Naming & Convention Standards
- **FR-028**: Slug conventions MUST enforce lower-case kebab-case for URL rewrites and lower-case snake_case for WordPress internal identifiers (CPT keys, taxonomy keys, option names).
- **FR-029**: The adapter MUST enforce strict identifier character limits (CPTs ≤ 20 chars, taxonomies ≤ 32 chars).
- **FR-030**: The adapter MUST maintain an exhaustive reserved-words registry (e.g., `post`, `page`, `attachment`, `revision`, `nav_menu_item`, `custom_css`, `customize_changeset`, `action`, `author`, `order`, `theme`, etc.) and reject collisions or apply deterministic prefixing.

#### 8. Relationship Support (Without ACF)
- **FR-031**: Parent-Child relationships MUST be mapped to native WordPress hierarchy (`hierarchical: true` and `post_parent`).
- **FR-032**: Categorical Many-to-Many relationships MUST be mapped to WordPress custom taxonomies.
- **FR-033**: Cross-Entity References (One-to-Many / Entity Reference) MUST be mapped to native WordPress post metadata (`register_post_meta`) with REST schema definition (`type: 'integer'` or `'array'`, referencing related post IDs).

#### 9. Adapter Output Format & Artifact Manifest
- **FR-034**: The adapter MUST emit a complete, self-contained WordPress plugin / mu-plugin directory containing:
  - `plugin.php` (main entry point with header, hooks, and provenance banner)
  - `inc/post-types.php` (declarative CPT registrations)
  - `inc/taxonomies.php` (declarative taxonomy registrations)
  - `inc/navigation.php` (nav menu location registrations and default menu manifests)
  - `inc/settings.php` (global settings registrations with REST exposure)
  - `inc/meta.php` (native entity relationship post-meta registrations)
  - `manifest.json` (machine-readable intermediate adapter definition detailing all registered keys, hooks, and SiteSpec mappings)

#### 10. Regeneration & Source-of-Truth Preservation
- **FR-035**: Running the adapter against an updated SiteSpec MUST idempotently overwrite generated files, removing decommissioned CPTs/taxonomies and updating existing definitions.
- **FR-036**: Generated artifacts MUST NOT depend on database state or admin mutations; SiteSpec remains the sole authoritative source of truth.

#### 11. Package Architecture
- **FR-037**: The adapter MUST be structured under `packages/wordpress-adapter` with clean public APIs:
  - `compileWordPressAdapter(spec: SiteSpec, options?: WordPressAdapterOptions): WordPressArtifactBundle`
  - `validateWordPressMapping(spec: SiteSpec): ValidationResult`
- **FR-038**: The package internal architecture MUST modularize:
  - `mapper/`: Maps SiteSpec IR to normalized WordPress definitions
  - `validators/`: Validates slugs, reserved words, and limits
  - `generators/`: Deterministic code/file emitters for CPTs, taxonomies, navigation, settings, and meta
  - `manifest/`: Emits machine-readable intermediate metadata for downstream tools (future ACF, WPGraphQL adapters)

#### 12. Testing Strategy
- **FR-039**: The package MUST include comprehensive unit tests verifying mapping rules, naming limits, and reserved word validation.
- **FR-040**: The package MUST maintain Golden SiteSpec fixtures verifying byte-for-byte deterministic output across repeated executions.
- **FR-041**: Emitted PHP code MUST pass syntax validation (`php -l` or static analysis) and adhere to WordPress VIP / Core coding standards.

### Key Entities

- **WordPressAdapterOptions**: Input configuration options (target output directory, plugin name/slug, namespace, prefix, restNamespace).
- **CPTDefinition**: Normalized model of a WordPress Custom Post Type registration (key, labels, rewrite slug, supports, rest/ui options, hierarchy).
- **TaxonomyDefinition**: Normalized model of a WordPress Taxonomy registration (key, associated post types, labels, hierarchy, rewrite options).
- **MenuDefinition**: Normalized model of a WordPress navigation menu, locations, and hierarchical items.
- **SettingsDefinition**: Normalized model of WordPress options, schemas, and REST endpoints for global site data.
- **RelationshipDefinition**: Normalized model of native WordPress relationships (post hierarchy, taxonomy links, post-meta references).
- **WordPressArtifactBundle**: Manifest of all generated files, code, and configuration scripts ready to drop into a WordPress instance.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: 100% of validated SiteSpec entities are compiled into syntactically valid WordPress CPT definitions with matching slugs, labels, and hierarchy.
- **SC-002**: 100% of validated SiteSpec taxonomies (categories, tags, custom taxonomies) are compiled into valid WordPress taxonomy definitions with correct post-type associations.
- **SC-003**: 100% byte-for-byte reproducibility: executing the adapter repeatedly with the same SiteSpec snapshot generates identical output files.
- **SC-004**: 0% manual configuration required in WordPress admin to establish post types, taxonomies, and menu structures.
- **SC-005**: 100% of generated CPTs, taxonomies, and settings have `show_in_rest: true` enabled for headless content retrieval.
- **SC-006**: Pre-flight validation detects and rejects 100% of reserved word collisions and slug length violations before artifact generation.
- **SC-007**: Native relationships (hierarchy, taxonomies, post meta) are generated without any dependency on ACF.
- **SC-008**: Adapter execution completes in under 2 seconds for a specification with up to 50 entities and taxonomies.
- **SC-009**: Output `manifest.json` provides complete symbol mapping allowing future ACF and WPGraphQL adapters to build upon it without modifying SiteSpec.

## Assumptions

- **Scope Boundary (v1)**: WordPress Adapter v1 focuses exclusively on generating WordPress content management structures (CPTs, taxonomies, navigation menus, global settings, native relationships). Custom fields (ACF), WPGraphQL schema generation, content population/seeding, user management, plugin auto-installation, and hosting deployment are explicitly out of scope for v1.
- **Output Artifact Format**: The primary output format for v1 is a clean, self-contained WordPress mu-plugin or plugin (PHP registration code + `manifest.json`) that WordPress can execute directly without external build steps.
- **Headless Orientation**: All custom post types, taxonomies, and registered settings are generated with REST API visibility enabled by default to facilitate headless consumption.
- **Input Validation**: The adapter assumes input specifications have passed syntactic and semantic validation against SiteSpec v1 rules.
