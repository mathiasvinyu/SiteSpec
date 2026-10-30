# Research: WPGraphQL Adapter v1

## 1. Architectural Strategy & Role

### Milestone Framing: Platform Schema Exposure vs Application Query Consumption

The milestone for this adapter sits squarely in the generation chain:
```text
SiteSpec
   ↓
WordPress
   ↓
ACF
   ↓
WPGraphQL
```

It is **NOT**:
```text
SiteSpec
   ↓
GraphQL Queries
   ↓
Astro
```

**Schema Exposure is a platform concern**: Defining how content entities, custom post types, taxonomies, ACF fields, relationships, and global settings become queryable nodes and fields in the WPGraphQL schema registry.
**Query Generation is an application concern**: Constructing specific query operations, documents, Apollo/urql clients, and Astro component bindings. Conflating the two would break separation of concerns and prematurely couple schema generation to specific frontend views.

### Decision: Dedicated `packages/wpgraphql-adapter` with a Two-Stage Pipeline (Normalizer → Renderer)
**Rationale**:
In accordance with the SiteSpec Constitution (Principles I, V, VIII, XI), SiteSpec is the single canonical source of truth and WPGraphQL is strictly an implementation/exposure adapter. WPGraphQL must never become a modelling layer, and frontend query concerns must not be conflated with backend schema exposure.
The adapter takes validated SiteSpec content models (and optional companion manifests from `wordpress-adapter` and `acf-adapter`) and normalizes them into an abstract **GraphQL Exposure Intermediate Representation (`GraphQL-IR`)**. A deterministic renderer then emits clean, idiomatic PHP registration code (`wpgraphql-schema.php` or mu-plugin extension) and a machine-readable `manifest.json`.

**Alternatives Considered**:
- *Direct string templating from SiteSpec AST directly to PHP*: Rejected because it tightly couples the abstract schema semantics to PHP string output, making unit testing brittle and preventing future exposure targets (e.g. headless Directus, Contentful, or mock GraphQL ASTs for Astro static generation).
- *Bundling inside `wordpress-adapter`*: Rejected because WPGraphQL is an independent adapter layer that depends on both WordPress structures and ACF field definitions; keeping it decoupled preserves clean separation of concerns and allows environments without WPGraphQL to use WordPress/ACF without extraneous code.

---

## 2. Input Dependencies & Boundary Contracts

### Decision: Direct SiteSpec normalization with optional enrichment from WordPress/ACF manifests
**Rationale**:
The user's planning guidance specifies:
"The adapter should consume existing outputs from: SiteSpec, WordPress Adapter, ACF Adapter, and should not independently infer content structures."
The WPGraphQL Adapter accepts:
1. `SiteSpecV1` specification object (canonical content types, taxonomies, fields, relations, settings).
2. Optional `wpManifest` (output from `packages/wordpress-adapter`, containing registered CPT slugs, taxonomy slugs, and settings keys).
3. Optional `acfManifest` / `fieldGroups` (output from `packages/acf-adapter`, containing generated field keys and field names).

If companion manifests are provided, the adapter aligns exactly with the slug and field keys assigned by the WordPress and ACF adapters. If companion manifests are omitted, the adapter uses the exact same deterministic naming algorithms as `packages/wordpress-adapter` and `packages/acf-adapter` to ensure consistent alignment.

---

## 3. Schema Exposure & Registration Strategy

### Decision: Native WPGraphQL Registration Hooks (`register_graphql_field`, `register_graphql_object_type`, `register_graphql_connection`)
**Rationale**:
WPGraphQL exposes content through:
1. **CPT Arguments**: When registering post types, passing `show_in_graphql => true`, `graphql_single_name => '...'`, and `graphql_plural_name => '...'`. For CPTs already registered, `register_post_type_args` or WPGraphQL type registration can be used.
2. **Taxonomy Arguments**: Passing `show_in_graphql => true`, `graphql_single_name => '...'`, and `graphql_plural_name => '...'`.
3. **ACF Field Group Exposure**: In ACF + WPGraphQL (via WPGraphQL for ACF), setting `show_in_graphql => true` and `graphql_field_name => '...'` on the field group exposes all ACF fields under that namespace (or registering them on the type).
4. **Custom Relationships & Settings**: Using WPGraphQL's `graphql_register_types` action hook:
   - `register_graphql_object_type('SiteSettings', [ ... ])`
   - `register_graphql_field('RootQuery', 'siteSettings', [ ... ])`
   - `register_graphql_connection()` or `register_graphql_field()` for cross-entity references (e.g. resolving post IDs stored in meta or ACF relationships to target GraphQL nodes).

---

## 4. Schema Naming Standards & Collision Avoidance

### Decision: Canonical PascalCase for Types, camelCase for Fields/Queries, and Explicit Keyword Isolation
**Rationale**:
- **GraphQL Types**: Strict PascalCase (e.g., `Service`, `Testimonial`, `TeamMember`, `CaseStudy`, `SiteSettings`).
- **GraphQL Fields & Queries**: Strict camelCase (e.g., `services`, `testimonials`, `heroTitle`, `contactDetails`).
- **Singular & Plural Conventions**: Plural forms are computed deterministically (handling common English irregularities like `ies`, `es`, `s`).
- **Reserved Word Registry**: GraphQL standard types (`Query`, `Mutation`, `Subscription`, `Node`, `PageInfo`, `ID`, `String`, `Int`, `Float`, `Boolean`) and WPGraphQL core types (`User`, `Post`, `Page`, `MediaItem`, `ContentNode`, `Comment`, `Plugin`, `Theme`).
- **Collision Resolution**: If a SiteSpec entity key collides with a reserved type, it is deterministically aliased with a domain prefix (e.g., `SitePost` or configured prefix `AppPost`) and documented in `manifest.json`.

---

## 5. Relationship Resolution Strategy

### Decision: Direct Type References for 1:1 and Connection / List Resolvers for 1:N and M:N
**Rationale**:
- **One-to-One / Many-to-One**: E.g., `TeamMember -> Service`. Exposes field `service: Service` on `TeamMember`. Resolver loads target post by ID and returns WPGraphQL post model.
- **One-to-Many / Many-to-Many**: E.g., `Service -> testimonials: [Testimonial]`. Exposes field `testimonials: [Testimonial]` or Relay-style connection `testimonials: ServiceToTestimonialConnection`. In v1, exposing a clean typed list `[Testimonial]` or standard WPGraphQL connection allows frontend consumers to fetch related entities in a single graph query without N+1 client requests.

---

## 6. Global Settings Exposure

### Decision: Dedicated `SiteSettings` Root Object and Query
**Rationale**:
WPGraphQL provides `generalSettings`, but SiteSpec defines rich business settings (contact details, company registration, multiple locations, social channels).
The adapter generates:
- `SiteSettings` object type containing typed fields (`companyName`, `contact`, `locations`, `socialLinks`).
- `siteSettings` root query field on `RootQuery`.
- Resolver pulling from WordPress `get_option()` keys registered by `packages/wordpress-adapter`.

---

## 7. Deterministic Output & Anti-Tampering

### Decision: SHA-256 Provenance Headers & Structured `manifest.json`
**Rationale**:
In accordance with Constitution Principle X (Regenerable Websites), identical inputs produce byte-for-byte identical output. Every generated file includes a provenance header warning against manual edits, and an intermediate `manifest.json` maps every SiteSpec symbol to its corresponding GraphQL type, field, and connection name. Downstream Astro generators can consume `manifest.json` to know the exact GraphQL query contracts without needing a running WordPress instance during development.

