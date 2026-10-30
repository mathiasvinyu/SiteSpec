# Phase 0 Research: WordPress Adapter v1

**Date**: 2026-10-29  
**Feature**: `specs/004-wp-adapter-v1`  
**Focus**: Intermediate WordPress Model Definition (IR), Native Structural Mappings, Renderers, and Idempotency  

---

## 1. Architectural Strategy: Two-Stage Compilation via Intermediate Model (IR)

### Decision
The WordPress Adapter will not compile directly from SiteSpec into PHP strings. Instead, it will implement a two-stage compilation pipeline:
1. **Stage 1 (Mapper & Normalizer)**: `SiteSpec AST/IR → WordPress Model Definition (WP-IR)`
   - Pure abstract semantic mapping.
   - Validates WordPress constraints (slug lengths, reserved words, collision handling).
   - Resolves labels, rewrite rules, hierarchy, object associations, REST visibility, and native relationships.
   - Represents the complete WordPress content management structure as a strongly-typed, schema-validated TypeScript object and JSON document.
2. **Stage 2 (Renderer / Emitter)**: `WordPress Model Definition (WP-IR) → Target Artifacts`
   - **PHP Plugin Renderer**: Emits a deterministic, drop-in WordPress plugin / mu-plugin (`plugin.php`, `inc/post-types.php`, `inc/taxonomies.php`, `inc/navigation.php`, `inc/settings.php`, `inc/meta.php`).
   - **Manifest / JSON Renderer**: Emits `manifest.json` containing the normalized intermediate WordPress Model Definition, symbol lookup tables, and provenance hashes.

### Rationale
- **Preserves the Constitution ("The Specification Is The Product")**: SiteSpec remains the sole authoritative source of truth. WordPress is treated strictly as an implementation target.
- **Prevents CMS Lock-in & Inversion of Truth**: Emitting an intermediate WordPress model ensures that domain semantics are cleanly decoupled from the idiosyncrasies of PHP syntax generation.
- **Enables Future Adapters Without Modifying SiteSpec**: Future adapters (such as ACF Adapter, WPGraphQL Adapter, or headless WordPress sync CLI) consume the standardized WordPress Model Definition (`WP-IR` / `manifest.json`), rather than having to parse PHP or re-implement WordPress naming and registration logic.
- **Deterministic & Golden-Snapshot Testable**: The intermediate model can be validated and diffed with 100% precision before any string-based PHP emission occurs.

### Alternatives Considered
- **Direct SiteSpec-to-PHP String Generation**: Rejected because it mixes semantic mapping with string templating, violates separation of concerns, makes downstream tool integration (like WPGraphQL or ACF adapters) parse PHP ASTs, and couples generation too tightly to WordPress runtime code.
- **WXR / WordPress XML Import File**: Rejected because WXR is meant for content instances/posts, not for programmatic CPT/taxonomy registration, and cannot be loaded as code.
- **Database Injection / WP-CLI Script**: Rejected for v1 because it requires a live running MySQL/WordPress database, violating fast local feedback loops and deterministic compilation.

---

## 2. WordPress Structural Mapping & Conventions

### Decisions & Mapping Rules

#### A. Custom Post Types (Entities)
- **Mapping**: Each SiteSpec `entity` maps to a `CPTDefinition`.
- **Key Standardization**: Lower-case snake_case (e.g. `services` → `service` or `services`, `case-studies` → `case_study`).
- **Length Constraint**: CPT keys MUST NOT exceed 20 characters (enforced by pre-flight validation).
- **Reserved Words Handling**: Reserved words (`post`, `page`, `attachment`, `revision`, `nav_menu_item`, `custom_css`, `customize_changeset`, `action`, `author`, `order`, `theme`, etc.) are detected. If an entity slug collides, the adapter applies a deterministic prefix (e.g., `ss_` or configurable `wpPrefix`) and emits a diagnostic log.
- **Arguments**:
  - `public: true`, `has_archive: true` (or custom slug if defined), `show_ui: true`, `show_in_menu: true`, `show_in_rest: true`.
  - `rest_base`: matching entity plural slug.
  - `hierarchical`: derived from SiteSpec entity definition (`entity.hierarchical`).
  - `supports`: default `['title', 'editor', 'thumbnail', 'excerpt', 'revisions']` plus `'page-attributes'` if hierarchical.

#### B. Taxonomies
- **Mapping**: Each SiteSpec `taxonomy` maps to a `TaxonomyDefinition`.
- **Classification**:
  - Built-in Category: `category` (attached to CPT via `register_taxonomy_for_object_type`).
  - Built-in Tag: `post_tag` (attached to CPT via `register_taxonomy_for_object_type`).
  - Custom Taxonomy: lower-case snake_case key (e.g. `service_category`, `industry`).
- **Length Constraint**: Taxonomy keys MUST NOT exceed 32 characters.
- **Arguments**:
  - `hierarchical: true` for category-style; `false` for tag-style.
  - `show_in_rest: true`, `show_ui: true`, `show_admin_column: true`.
  - `rewrite: { slug: string, hierarchical: boolean }`.

#### C. Navigation
- **Mapping**: SiteSpec `navigation` structures map to `MenuDefinition`.
- **Locations**: Declares menu locations via `register_nav_menus`:
  - `primary-header`: Primary Header Menu
  - `secondary-header`: Utility / Secondary Header Menu
  - `footer`: Footer Navigation
- **Hierarchical Items**: The intermediate model represents menu items as a tree of `{ id, title, url, target, parentId, order, children }`. The PHP renderer emits a one-time provisioning / synchronization routine or headless REST-compatible menu structure.

#### D. Global Settings & Site Identity (Without ACF)
- **Mapping**: SiteSpec `site` metadata and business info map to `SettingsDefinition`.
- **Core Options**: `blogname` (site name), `blogdescription` (tagline), `WPLANG` (locale).
- **Custom Global Settings**: Registered via WordPress Core `register_setting` with `type: 'object'` and a formal JSON Schema, exposed to the REST API (`show_in_rest: { schema: { ... } }`).
- **Fields**: Company info, contact details, physical locations, social media links.
- **Architectural Value**: Fully functional in headless WordPress via native `/wp-json/wp/v2/settings` without requiring ACF Option Pages.

#### E. Native Relationships (Without ACF)
- **Parent-Child**: Same-type hierarchy uses native CPT `hierarchical: true` and core `post_parent`.
- **Categorical Many-to-Many**: Uses custom or core taxonomies linked to multiple post types.
- **Entity References (One-to-Many / Cross-Entity)**: Native `register_post_meta` registered on the source post type:
  - Meta key: snake_case reference (e.g. `related_service_id` or `team_member_ids`).
  - REST schema: `type: 'integer'` (single) or `type: 'array', items: { type: 'integer' }` (multiple).
  - Exposed directly in WP REST API (`show_in_rest: true`).

---

## 3. Package Structure & Public API

### Decision
Create `packages/wordpress-adapter` in the workspace following the monorepo architecture used by `packages/astro-generator`:
- Pure TypeScript implementation.
- Export clean public functions:
  - `compileWordPressModel(spec: SiteSpec, options?: WordPressAdapterOptions): WordPressModelDefinition`
  - `renderWordPressPlugin(model: WordPressModelDefinition, options?: WordPressAdapterOptions): WordPressArtifactBundle`
  - `compileWordPressAdapter(spec: SiteSpec, options?: WordPressAdapterOptions): WordPressArtifactBundle`
  - `validateWordPressMapping(spec: SiteSpec): ValidationResult`

---

## 4. Regeneration & Idempotency Strategy

### Decision
- Emitted plugin files are 100% deterministic, overwriting generated directories cleanly.
- Header banners include SHA-256 provenance hashes of the input SiteSpec.
- A `manifest.json` file is produced alongside the PHP files, documenting:
  - Input SiteSpec ID & content hash.
  - Adapter generator version.
  - Complete list of registered CPTs, taxonomies, menus, settings, and meta keys.
  - Warnings against direct modifications.

