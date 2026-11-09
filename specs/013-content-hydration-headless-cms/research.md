# Research: Phase 5 – Content Hydration & Headless CMS Adapters

**Feature**: Content Hydration & Headless CMS Adapters (`specs/013-content-hydration-headless-cms`)  
**Date**: 2026-11-08

## 1. Automated Mock Data Hydration & Zero-Empty-States

### Unknown / Problem Statement
How should SiteSpec generate realistic, sector-specific mock seed data for declared entities and collections (`services`, `case-studies`, `team`, etc.) so that static site generators (like Astro) can build dynamic collection routes (`[slug].astro`) without empty state errors or missing parameters?

### Decision
Implement a deterministic `MockDataGenerator` engine within `@sitespec/content-model` or as a hydration pipeline step in `@sitespec/astro-generator`:
1. **Deterministic Seeding**: Use a deterministic pseudo-random or hash-seeded generator based on `spec.metadata.id` to guarantee 100% reproducible test and snapshot runs.
2. **Archetype / Sector Dictionaries**: Supply domain-tailored content catalogs for primary archetypes:
   - *Professional Services* (Accounting, Legal, Consulting): realistic advisory service names, CPA credentials, case study financial metrics.
   - *Local Business* (Veterinary, Medical, Construction): treatment descriptions, doctor bios, project portfolio scopes.
   - *Digital / SaaS*: API documentation features, pricing tier metrics, customer logo names.
   - *Complex Enterprise*: global logistics hub names, compliance standards, regional office details.
3. **Relational Consistency**: When generating entities that reference other entities (e.g. `case-study.authorId -> team.id`, or `service.category -> category.slug`), generate parent entities first, extract valid keys, and link foreign keys strictly from the known pool.
4. **Zero-Empty-State Fallback**: If a route is defined with parameter `[slug]` or `{slug}`, automatically synthesize at least 3-5 rich mock records if no static data is explicitly supplied in the spec.

### Rationale
- Completely removes empty wireframes and prevents Astro build failures during `getStaticPaths()`.
- Guarantees high visual polish during client walkthroughs and automated visual diff evaluations.
- Adheres to Constitution Principle VI (Deterministic Generation) and Principle XI (Separation of Concerns).

### Alternatives Considered
- *Using third-party external faker libraries at build time*: Rejected due to non-deterministic output drift across builds and unnecessary bundle bloat.
- *Prompting LLMs during build time*: Strictly forbidden by Constitution Principle VI ("Production code, CMS configurations, data-fetching layers... MUST be produced by deterministic, versioned code generators").

---

## 2. WordPress + ACF + WPGraphQL Schema Synchronization

### Unknown / Problem Statement
How should SiteSpec content models compile into WordPress Custom Post Types, Advanced Custom Fields (ACF) field groups, and WPGraphQL schema definitions, ensuring bidirectional synchronization and headless readiness?

### Decision
Extend `@sitespec/wordpress-adapter` (and modular packages `@sitespec/acf-adapter` & `@sitespec/wpgraphql-adapter`):
1. **Custom Post Type (CPT) Registration**: Emit standard WordPress `register_post_type` calls with arguments:
   - `show_in_rest: true`
   - `show_in_graphql: true`
   - `graphql_single_name` and `graphql_plural_name` derived deterministically from entity singular/plural names.
   - `supports`: `['title', 'editor', 'thumbnail', 'excerpt', 'custom-fields']`.
2. **ACF Field Group Definitions**:
   - Emit both ACF JSON exports (`acf-json/group_{entityKey}.json`) and PHP registration arrays (`acf_add_local_field_group`).
   - Map SiteSpec primitive and complex types:
     - `text` / `string` ➔ `text`
     - `markdown` / `rich-text` ➔ `wysiwyg`
     - `media` / `image` ➔ `image` (return format: `array` or `id`)
     - `boolean` ➔ `true_false`
     - `number` ➔ `number`
     - `relation` / `reference` ➔ `post_object` or `relationship`
     - `repeater` / `list` ➔ `repeater`
   - Enable GraphQL exposure: `show_in_graphql: 1`.
3. **WPGraphQL Schema & Query Fragments**:
   - Emit GraphQL fragments and query templates corresponding to each entity schema so the Astro/Next.js frontend can query the WPGraphQL endpoint with zero manual query authoring.

### Rationale
- ACF JSON is the industry standard for version-controlled, zero-click field syncing in WordPress.
- WPGraphQL with ACF extensions provides a production-grade headless data layer.
- Fully aligns with Constitution Principle V (CMS-Agnostic Design) and Principle VIII (Replaceable Adapters).

### Alternatives Considered
- *Custom SQL tables in WordPress*: Rejected because editorial users lose the intuitive WordPress admin editing UI and media library integration.
- *Native Gutenberg Block attributes*: Valuable for rich text, but structured relational entities require dedicated CPTs and ACF fields for headless API querying.

---

## 3. Payload CMS & Sanity Schema Adapters

### Unknown / Problem Statement
How do we ensure multi-CMS portability for modern TypeScript-native (Payload CMS) and document-centric (Sanity) headless engines?

### Decision
1. **Payload CMS Adapter (`@sitespec/payload-adapter`)**:
   - Emit native TypeScript collection configs: `CollectionConfig`.
   - Map SiteSpec fields to Payload field types (`text`, `richText`, `upload`, `relationship`, `array`).
2. **Sanity Adapter (`@sitespec/sanity-adapter`)**:
   - Emit native Sanity Studio schema objects (`defineType({ type: 'document', ... })`).
   - Map SiteSpec fields to Sanity schema types (`string`, `text`, `blockContent`, `image`, `reference`, `array`).

### Rationale
- Demonstrates true CMS vendor independence (Constitution Principle XII) and replaceable adapters (Principle VIII).
- Validates that SiteSpec's canonical content model is genuinely CMS-agnostic (Principle V).

