# Feature Specification: Define SiteSpec v1

**Feature Branch**: `001-define-sitespec-v1`

**Created**: 2026-10-28

**Status**: Draft

**Input**: User description: "Define SiteSpec v1 — the canonical, framework-agnostic, CMS-agnostic website specification model for the platform."

## 1. Purpose

### Role Within the Platform Architecture

**SiteSpec v1** is the canonical, machine-validated, and human-readable specification format that defines a complete business website as a structured domain document. Within the platform's five-layer architecture (`Intent & Discovery → Canonical Specification → Intermediate Representation → Deterministic Target Adapters → Deployed Artefacts`), SiteSpec v1 occupies the foundational **Canonical Specification** layer—the single authoritative source of truth from which all downstream artefacts derive.

### Problems Solved

1. **Eliminates Source-of-Truth Drift**: Traditional website builders and AI code generators emit framework-specific source code that immediately becomes a maintenance liability. SiteSpec captures *what* the website is (business identity, information architecture, content models, component composition, design system, and delivery rules) independently of *how* it is compiled.
2. **Decouples Website Value from Technology Churn**: Frontend frameworks, headless CMSs, data query layers, and cloud hosting providers evolve or become obsolete every few years. By encoding a website in a portable specification, the website's intellectual and structural capital survives indefinitely across technology migrations.
3. **Bridges AI Discovery and Deterministic Engineering**: AI excels at business discovery, information architecture synthesis, and structured authoring, whereas deterministic compilers excel at emitting bug-free, type-safe production code. SiteSpec v1 serves as the strict contract boundary between upstream AI-assisted authoring and downstream deterministic generators.
4. **Enables Human-in-the-Loop Blueprint Governance**: Stakeholders can review, diff, version, approve, or roll back a complete website blueprint before a single line of application code or CMS configuration is generated.

---

## 2. Design Goals

| Goal | Definition | Target Outcome |
|------|------------|----------------|
| **Framework Independence** | Zero conceptual or syntactic reliance on any frontend rendering framework. | The identical SiteSpec v1 document can be compiled into static, server-rendered, or hybrid frontends across different UI ecosystems without modifying the specification. |
| **CMS Independence** | Abstract content modeling decoupled from database tables, post types, or proprietary field plugins. | Content types, fields, taxonomies, and relationships compile cleanly to any relational, document, or git-based CMS adapter. |
| **Human Readability** | Clear, self-documenting domain terminology structured for review by architects, designers, and business stakeholders. | A non-framework-specialist can read a SiteSpec v1 document and understand the business, sitemap, page structure, and content model within 10 minutes. |
| **Machine Readability & Determinism** | Strict structural typing, canonical ordering, and explicit enumerations with zero implicit heuristics. | Validators and generators parse, normalize, and compile SiteSpec v1 documents with 100% deterministic repeatability. |
| **Versionability** | Text-based, line-diffable serialization with semantic schema versioning and content-addressed snapshot integrity. | Specifications can be stored in standard version control, diffed in pull requests, branched, and rolled back safely. |
| **Extensibility** | Namespaced extension envelopes and capability declarations that allow evolution without breaking existing specifications. | Future v1.x minor versions and third-party adapters can introduce new capabilities while preserving 100% backward compatibility with v1.0.0 documents. |
| **Regenerability** | Self-contained completeness such that no external hidden state is required to rebuild a site's structure and contracts. | Deleting all generated repositories and re-running generators against a SiteSpec v1 snapshot reproduces a structurally and functionally equivalent website at any time. |

---

## Clarifications

### Session 2026-10-28

- Q: Should each of the 16 canonical component types enforce a strict, specification-defined schema for its `props` and `dataBindings`, or allow open key-value `props` validated only by downstream generators? → A: Strict per-component contracts: each of the 16 canonical `componentType`s defines an explicit schema of required/optional `props` and `dataBindings` validated by `VAL-SYN` before generation.
- Q: How should `richText` field values be serialized inside SiteSpec v1 documents (`seedEntries` and component `props`)? → A: Restricted CommonMark Markdown string supporting headings, paragraphs, lists, links, and emphasis, with raw HTML/scripts rejected by validation.
- Q: How should SiteSpec v1 handle multi-locale content values across `seedEntries`, `pages`, and `navigation` when `site.locales` is configured? → A: Default-locale scalars + CMS `localized` flags: all text values in v1.0 are plain strings in `locales.default`, while `field.localized` instructs CMS generators which fields support translation.
- Q: Which relationship `cardinality` values should SiteSpec v1 allow in `contentModel.relationships`? → A: Four directionalities (`oneToOne`, `oneToMany`, `manyToOne`, `manyToMany`), where `oneToOne`/`manyToOne` bind a single target ID on `sourceFieldId` and `oneToMany`/`manyToMany` bind an array of target IDs.
- Q: Should the SiteSpec v1 validator treat all diagnostics as blocking errors, or support both blocking `error`s and non-blocking `warning`s for advisory checks? → A: Two-tier severity (`error` + `warning`): zero `error`s required for `approved` status and generation; `warning`s report non-fatal quality advisories (unused assets, empty seed collections, SEO length hints).

---

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Author and Validate a Complete Business Website Blueprint (Priority: P1)

A website architect or AI-assisted authoring workflow defines a complete business website—including business context, design system, content model, navigation, and page compositions—inside a single SiteSpec v1 document and validates its structural and referential integrity before any generator runs.

**Why this priority**: Without a complete, self-contained, and verifiable canonical specification model, no downstream review, normalization, or deterministic generation can occur.

**Independent Test**: Can be fully tested by authoring a SiteSpec v1 document for a multi-page business website (e.g., services, case studies, team, locations, and contact flows) and running the specification validator to confirm zero syntactic or referential errors.

**Acceptance Scenarios**:

1. **Given** a business's identity, goals, sitemap, content types, component sections, and design tokens, **When** encoded as a SiteSpec v1 document, **Then** 100% of those domain concepts are represented explicitly without requiring framework-specific or CMS-specific fields.
2. **Given** a SiteSpec v1 document containing a broken cross-reference (e.g., a page section referencing a non-existent `contentTypeId` or a navigation item referencing an undefined `pageId`), **When** evaluated against SiteSpec v1 validation rules, **Then** validation fails with an exact path-addressed diagnostic error.

---

### User Story 2 - Review and Approve Website Blueprint Before Generation (Priority: P2)

A business stakeholder or product owner inspects a SiteSpec v1 document (directly or through a blueprint viewer) to verify the site's pages, navigation hierarchy, content entities, brand tokens, and conversion flows prior to authorizing website generation.

**Why this priority**: Enforces the constitutional principle *Human Review Before Generation* (`Principle VII`), catching domain misalignment before compute and infrastructure provisioning occur.

**Independent Test**: Can be tested by presenting the example SiteSpec v1 document to a reviewer who has no knowledge of the target frontend or CMS stack and verifying they can accurately trace every page, its sections, its bound content types, and its navigation placement.

**Acceptance Scenarios**:

1. **Given** a valid SiteSpec v1 document, **When** reviewed by a stakeholder, **Then** the stakeholder can identify all pages, their URL slugs, their ordered visual sections, their SEO metadata rules, and the business conversion goals they serve.
2. **Given** two revisions of a SiteSpec v1 document, **When** compared in a standard text diff, **Then** changes to page sections, content fields, or design tokens appear as clean, isolated, human-intelligible changes.

---

### User Story 3 - Compile Identical Specification Across Multiple Target Adapters (Priority: P3)

A platform generator engineer consumes a single approved SiteSpec v1 snapshot to produce derived artefacts for two distinct implementation stacks (e.g., Stack A and Stack B) without altering the SiteSpec v1 document.

**Why this priority**: Proves framework independence, CMS independence, and replaceable adapter boundaries (`Principles IV, V, VIII, X`).

**Independent Test**: Can be tested by mapping every construct in the SiteSpec v1 specification to two independent target domain models and verifying that zero unmapped domain concepts or technology leaks exist.

**Acceptance Scenarios**:

1. **Given** an approved SiteSpec v1 document, **When** inspected by a frontend generator and a CMS schema generator, **Then** both generators have all required structural, typing, validation, relationship, and layout contracts needed to emit their respective artefacts deterministically.
2. **Given** an approved SiteSpec v1 document that uses an optional capability, **When** evaluated against a target adapter's capability manifest prior to generation, **Then** compatibility is verified deterministically before artefact emission begins.

---

### User Story 4 - Evolve Specification Schema Without Breaking Existing Websites (Priority: P4)

A platform maintainer upgrades a v1.0.0 SiteSpec document to a newer minor schema revision or attaches adapter-specific hints via the extensibility envelope while preserving full backward compatibility and deterministic regeneration.

**Why this priority**: Guarantees the 5–10 year longevity requirement established in the project constitution (`Section 13.4`).

**Independent Test**: Can be tested by validating a v1.0.0 specification under a v1.1.0 schema validator and confirming lossless forward migration and identical core domain semantics.

**Acceptance Scenarios**:

1. **Given** a valid `1.0.0` SiteSpec document, **When** validated against a future `1.x` minor schema version, **Then** the document remains valid without manual rewrites.
2. **Given** vendor or experimental extensions placed inside the `extensions` envelope, **When** processed by a core validator or a generator that ignores unknown extensions, **Then** core specification validation and standard generation succeed without error.

---

### Edge Cases

- **Circular Navigation or Taxonomy Hierarchies**: What happens when a parent page or taxonomy term references a descendant as its own parent? Validation MUST reject any cycle in `Page.parentId`, `NavigationItem.children`, or hierarchical `Taxonomy` trees (`VAL-REF-004`).
- **Slug Collisions Between Static Pages and Dynamic Collection Routes**: What happens when a static page defines slug `/services/consulting` while a collection page template defines route pattern `/services/:slug`? Validation MUST detect overlapping route patterns and require explicit disambiguation or reject ambiguous collisions (`VAL-CON-002`).
- **Bidirectional Content Relationships & Deletion Semantics**: How does the specification handle cyclic content references (e.g., `Service` ↔ `CaseStudy` ↔ `TeamMember`)? Relationships MUST declare explicit cardinality (`oneToOne`, `oneToMany`, `manyToOne`, `manyToMany`), directionality, and `onDelete` integrity rules (`restrict`, `setNull`, `cascade`) (`VAL-REF-003`).
- **Missing Optional Content or Empty Collections**: What happens when a page section binds to a collection (e.g., `testimonials`) that currently has zero published entries? Component composition contracts MUST support explicit `emptyState` behavior (`hideSection`, `showFallbackMessage`, or `renderStaticPropsOnly`).
- **Locale Configuration & Translatable Field Contracts**: How does SiteSpec v1 represent locale settings and translatable content? All text values in SiteSpec v1.0 (`seedEntries`, `pages`, `navigation`, `props`) are plain scalar strings authored in `site.locales.default`, while `field.localized: boolean` on `contentType.fields` instructs CMS generators which fields to provision as translatable (`VAL-CON-004`).

---

## 3. Domain Model

SiteSpec v1 models a website as a cohesive graph of 14 core domain entities. Every entity uses stable, human-readable `kebab-case` or `camelCase` identifiers (`id`) for deterministic cross-referencing.

```mermaid
erDiagram
    SITESPEC ||--|| METADATA : "governed by"
    SITESPEC ||--|| SITE : "defines"
    SITESPEC ||--|| BUSINESS : "contextualizes"
    SITESPEC ||--|| DESIGN_SYSTEM : "styled by"
    SITESPEC ||--|| CONTENT_MODEL : "structures data via"
    SITESPEC ||--o{ PAGE_TEMPLATE : "standardizes layouts via"
    SITESPEC ||--|{ PAGE : "publishes"
    SITESPEC ||--|{ NAVIGATION : "organizes links in"
    SITESPEC ||--o{ FORM : "captures input via"
    SITESPEC ||--o{ DEPLOYMENT_PROFILE : "declares delivery targets in"

    CONTENT_MODEL ||--o{ CONTENT_TYPE : "contains"
    CONTENT_MODEL ||--o{ TAXONOMY : "classifies via"
    CONTENT_MODEL ||--o{ RELATIONSHIP : "connects via"

    CONTENT_TYPE ||--|{ FIELD : "composed of"
    PAGE ||--o| PAGE_TEMPLATE : "inherits from"
    PAGE ||--|{ COMPONENT_INSTANCE : "renders ordered"
    COMPONENT_INSTANCE ||--o{ DATA_BINDING : "binds content via"
    NAVIGATION ||--|{ NAVIGATION_ITEM : "contains"
    NAVIGATION_ITEM }o--o| PAGE : "targets"
```

### Entity Catalogue & Evaluation

| Entity | Role in SiteSpec v1 | Architectural Evaluation & Refinement |
|--------|---------------------|---------------------------------------|
| **1. Specification Metadata (`metadata`)** | Governs the specification document itself: `specVersion`, `id`, `revision`, timestamps, lifecycle `status`, and provenance. | **Added (Essential)**: Required to satisfy `Principle IX (Versionable Specifications)` and `Section 6 (Immutable Snapshots)`. |
| **2. Site (`site`)** | Defines website-level identity, primary purpose, target audiences, conversion goals, localization settings, global SEO defaults, and legal/compliance policies. | **Refined**: Separates digital property configuration (`site`) from the real-world organization (`business`) so one business can own multiple sites or microsites. |
| **3. Business (`business`)** | Captures real-world organizational context: legal/brand name, industry classification, value proposition, brand voice, physical/service locations, contact channels, trust signals, and social profiles. | **Retained & Enriched**: Crucial for grounding AI discovery, structured schema.org metadata generation, and consistent copy/blueprint alignment. |
| **4. Design System (`designSystem`)** | Defines semantic colour tokens, typography scales, spacing/sizing scales, layout grid rules, elevation/radius tokens, motion preferences, and brand asset references. | **Refined**: Expressed strictly as W3C-aligned semantic design tokens rather than CSS classes or utility framework configurations. |
| **5. Content Type (`contentModel.contentTypes`)** | Defines structured domain entities (collections such as `service`, `team-member`, `case-study` or singletons such as `global-announcement`). | **Retained**: Replaces CMS-specific "Custom Post Types" with a clean domain entity model supporting both `collection` and `singleton` kinds. |
| **6. Field (`contentType.fields`)** | Defines typed attributes on a Content Type or Component slot, including scalar/composite types, validation constraints, localization flags, and default values. | **Retained**: Uses a canonical 18-type platform-neutral scalar/composite vocabulary instead of CMS plugin field types. |
| **7. Taxonomy (`contentModel.taxonomies`)** | Defines hierarchical (tree) or flat (tag) classification schemes that can be attached to one or more Content Types. | **Retained**: Modelled as a first-class entity separate from Content Types so categories/tags remain semantically distinct from relational entities. |
| **8. Relationship (`contentModel.relationships`)** | Defines explicit, named associations between Content Types with cardinality (`oneToOne`, `oneToMany`, `manyToOne`, `manyToMany`), directionality, inverse field names, and referential integrity rules. | **Promoted to First-Class Entity**: Rather than hiding links inside opaque field settings, explicit Relationship definitions enable generators to synthesize proper foreign keys, junction tables, or GraphQL connections deterministically. |
| **9. Page Template (`pageTemplates`)** | Defines reusable structural archetypes (e.g., `default-marketing`, `collection-index`, `collection-detail`, `landing-page`) specifying regions, structural chrome (header/footer visibility), and shared component slots. | **Promoted to First-Class Entity**: Eliminates duplication across pages and cleanly separates structural layout regions from individual page instances. |
| **10. Page (`pages`)** | Represents either a static routable view (`static`) or a dynamic collection-backed route pattern (`collectionDetail`, `collectionIndex`, `taxonomyArchive`), complete with slug/route rules, metadata, and an ordered tree of Component Instances. | **Refined**: Unifies static pages and dynamic collection routing under one coherent routing and composition model. |
| **11. Component Instance (`Section / Component`)** | Represents a semantic UI building block placed within a Page or Page Template region, defined by its semantic `componentType`, `variant`, `props`, `dataBindings`, `slots`, and `emptyState` rules. | **Refined**: Models *semantic intent and data binding* rather than DOM nodes or framework component files. |
| **12. Navigation (`navigation`)** | Defines named navigation structures (`primaryHeader`, `utilityHeader`, `footerColumns`, `mobileDrawer`, `legalFooter`) composed of hierarchical `NavigationItem` nodes linked to `pageId`s or external URLs. | **Retained**: Keeps menu hierarchy decoupled from page nesting so URL structure and visual menus can vary independently when needed. |
| **13. Forms & Interactive Flows (`forms`)** | Defines declarative lead-capture, contact, booking, or newsletter schemas (fields, validation, consent requirements, submission intent, and confirmation behaviour). | **Added**: Almost every modern business website requires conversion forms; declaring them in the spec prevents ad-hoc plugin lock-in. |
| **14. Deployment Profile (`deploymentProfiles`)** | Optional, vendor-neutral declaration of runtime delivery expectations: rendering mode (`static`, `hybrid`, `server`), caching posture, redirect rules, security headers, and required environment capability contracts. | **Refined as Optional & Vendor-Neutral**: Describes *operational characteristics* (e.g., "static pre-rendering with edge redirects and form submission webhook capability") rather than cloud vendor scripts. |

---

## 4. Core Specification Structure

A SiteSpec v1 document is a UTF-8 encoded YAML or canonical JSON document conforming to the following top-level structure:

```yaml
$schema: "https://schemas.sitespec.org/v1/sitespec.schema.json"
specVersion: "1.0.0"

metadata:            # MANDATORY — Document identity, revision, status, and audit trail
site:                # MANDATORY — Website-level configuration, locales, goals, and global SEO
business:            # MANDATORY — Business identity, value proposition, contact, and locations
designSystem:        # MANDATORY — Brand identity, semantic colour, typography, spacing, and layout tokens
contentModel:        # MANDATORY — Content types, fields, taxonomies, relationships, and seed/static entries
pageTemplates:       # MANDATORY — Reusable page layout archetypes and structural regions
pages:               # MANDATORY — Routable static and dynamic pages with ordered component compositions
navigation:          # MANDATORY — Named navigation menus and hierarchical link structures
forms:               # OPTIONAL  — Declarative conversion forms and submission contracts
assets:              # OPTIONAL  — Logical registry of media/brand asset descriptors and alt-text contracts
deploymentProfiles:  # OPTIONAL  — Vendor-neutral rendering, caching, redirect, and runtime capability profiles
extensions:          # OPTIONAL  — Namespaced extension envelope (x-*) for experimental or adapter-specific metadata
```

### Mandatory vs. Optional Sections & Rationale

| Section | Requirement | Rationale |
|---------|-------------|-----------|
| `specVersion` | **Mandatory** | Identifies the exact SiteSpec meta-schema version (`1.0.0`) so validators and generators select the right parser and migration rules (`Section 6.1` of Constitution). |
| `metadata` | **Mandatory** | Tracks specification UUID/slug, semantic version of the site blueprint, lifecycle state (`draft`, `in_review`, `approved`, `archived`), and author/approval provenance. |
| `site` | **Mandatory** | Every website requires a canonical title, primary domain intent, default locale, target audiences, and baseline metadata/SEO rules. |
| `business` | **Mandatory** | SiteSpec targets modern business websites; capturing structured business context is essential for both human blueprint review and structured data (JSON-LD / local SEO) generation. |
| `designSystem` | **Mandatory** | Without explicit design tokens, generators would be forced to invent arbitrary visual styling (`Principle XV: Explicit Specifications Over Implicit Behaviour`). |
| `contentModel` | **Mandatory** | Defines the structured domain entities of the website. Even a simple brochure site has structured content entities or singleton blocks; complex sites have rich collections, taxonomies, and relationships. |
| `pageTemplates` | **Mandatory** | Enforces structural consistency across pages by declaring explicit header/main/aside/footer regions and layout rules. Requires at least one default template. |
| `pages` | **Mandatory** | A website specification without at least one routable home page (`isHome: true`) cannot produce a functional website. |
| `navigation` | **Mandatory** | Every navigable website requires at least one primary navigation structure so users and crawlers can traverse the information architecture. |
| `forms` | **Optional** | While common, purely informational websites or sites delegating conversions to external links may have zero native forms. Mandatory whenever any page includes a `form-section` component binding to a form ID. |
| `assets` | **Optional** | Logical media asset descriptors (logos, hero imagery, documents) can be registered centrally for reuse and accessibility validation, or omitted during early blueprint stages when using semantic placeholders. |
| `deploymentProfiles` | **Optional** | Preserves strict separation between website domain semantics and operational hosting targets. Generators apply a standard static/hybrid baseline if omitted. |
| `extensions` | **Optional** | Provides an escape hatch (`x-<namespace>`) for custom metadata without polluting the core specification schema. Generators MUST be able to compile a valid site even if `extensions` is stripped. |

---

## 5. Page Model

The Page Model defines how URLs, structural layouts, SEO metadata, and visual component trees are represented.

### 5.1 Page Kinds & Routing Rules

Every entry in `pages` MUST declare a `kind` that governs how its URL route is resolved:

1. **`static`**: A single concrete page with a fixed `slug` (e.g., `"/"` for home, `"/about"`, `"/contact"`, `"/services"`).
2. **`collectionIndex`**: A listing/archive page bound to a `contentTypeId` (e.g., `"/case-studies"` with pagination and optional taxonomy filtering).
3. **`collectionDetail`**: A dynamic page blueprint generated for each published item of a bound `contentTypeId`, using a parameterized `routePattern` (e.g., `"/services/{slug}"` or `"/locations/{city}/{slug}"`).
4. **`taxonomyArchive`**: A dynamic listing page generated for each term of a bound `taxonomyId` (e.g., `"/industries/{termSlug}"`).
5. **`system`**: Utility views such as `notFound` (`404`) or `searchResults`.

### 5.2 Slugs & Hierarchical Path Resolution

- Root homepage MUST set `isHome: true` and `slug: "/"`.
- Non-root static pages MAY declare a `parentId` referencing another static page; the effective path is either explicitly declared in `path` (e.g., `"/about/leadership"`) or derived from the parent chain plus `slug` (`"leadership"`). Both `slug` and canonical `path` MUST be normalized to lowercase `kebab-case` segments without trailing slashes.
- Dynamic routes (`collectionDetail`, `taxonomyArchive`) use curly-brace token placeholders (`{slug}`, `{category}`) that MUST correspond to valid `slug` or taxonomy fields on the bound Content Type.

### 5.3 Page Templates & Structural Layouts

`pageTemplates` define the macro-structure of a page so individual pages only specify what varies:

- **`regions`**: Named structural slots (`header`, `hero`, `main`, `sidebar`, `beforeFooter`, `footer`) with layout disposition (`fullBleed`, `contained`, `twoColumnAsymmetric`, `splitScreen`).
- **`chrome`**: Explicit visibility flags for global navigation bars, breadcrumbs, announcement banners, and footers (e.g., a high-conversion landing page template can disable `showUtilityNav` and `showBreadcrumbs`).
- **`pinnedComponents`**: Components that appear automatically in template regions across all pages using that template unless explicitly overridden.

### 5.4 Page Metadata & SEO Contract

Each Page defines a `seo` block supporting static values for `static` pages and token interpolation (e.g., `"{item.title} | {site.name}"`) for dynamic pages:
- `title`, `description`, `canonicalStrategy` (`self`, `custom`), `robots` (`index`, `follow`, `noindex`, `nofollow`), `openGraph` (`type`, `imageAssetId`), and `structuredDataTypes` (semantic schema intent such as `LocalBusiness`, `Service`, `FAQPage`, `Article`, `BreadcrumbList`).

### 5.5 Component Composition & Navigation Relationships

- Each page contains an ordered `sections` array of **Component Instances** mapped to template regions (defaulting to `main`).
- Pages do not hardcode menu positions inside themselves; instead, `navigation` menus reference pages by `pageId`, while pages optionally declare `breadcrumbParentId` (or inherit it from `parentId`) to ensure deterministic breadcrumb trails.

---

## 6. Content Model

The Content Model (`contentModel`) is an abstract, relational-and-document-capable domain schema that models all structured content independent of any CMS.

### 6.1 Content Types (`contentTypes`)

Each Content Type represents a distinct domain entity and declares:
- **`id`**: Unique machine identifier in `kebab-case` (e.g., `service`, `team-member`, `testimonial`, `location`, `case-study`).
- **`name` & `pluralName`**: Human-readable singular and plural labels (e.g., `"Service"` / `"Services"`).
- **`kind`**:
  - `collection`: Multiple addressable records (e.g., Services, Team Members, Testimonials, Locations, Case Studies).
  - `singleton`: A single global record (e.g., Global CTA Banner, Company Metrics Summary).
- **`routeable`**: Boolean indicating whether individual items have standalone detail URLs (via a `collectionDetail` page).
- **`identifierField`**: The primary human-readable title/label field (e.g., `title` or `fullName`).
- **`slugField`**: Source field and generation rule for URL slugs when `routeable: true`.
- **`publishingPolicy`**: Draft/publish lifecycle support, default sort order (`field`, `direction`), and archive behaviour.
- **`taxonomies`**: List of `taxonomyId`s that classify this Content Type.
- **`fields`**: Ordered list of Field definitions.

#### Standard Business Domain Entities Supported Out-of-the-Box

SiteSpec v1 natively models common business entities through `contentTypes`:
- **Services (`service`)**: Title, summary, rich body, icon/image, key deliverables list, pricing tier/starting price, FAQ items, related case studies, and target CTA.
- **Team Members (`team-member`)**: Full name, role/title, department taxonomy, biography, headshot media asset, credentials/certifications, social links, and associated locations/services.
- **Testimonials (`testimonial`)**: Client quote, author name, author role, client company, rating (1–5), featured flag, verification date, and relationship to the relevant Service or Case Study.
- **Locations (`location`)**: Branch name, physical address object, geo-coordinates (`lat`, `lng`), service radius, phone, email, operating hours schedule, and available services at that branch.
- **Case Studies (`case-study`)**: Project title, client name, industry taxonomy, challenge, solution, measurable outcomes (repeatable metric blocks), gallery images, related services, and linked client testimonial.

### 6.2 Field Model & Canonical Data Types (`fields`)

Every field on a Content Type declares `id`, `label`, `description`, `type`, `required`, `localized`, `defaultValue`, and `validation`. SiteSpec v1 standardizes **18 platform-neutral field types**:

| Category | Canonical Field Types | Description |
|----------|-----------------------|-------------|
| **Textual** | `shortText`, `longText`, `richText`, `slug`, `email`, `url`, `phone` | Plain strings, multiline text, restricted CommonMark Markdown strings for `richText` (headings, paragraphs, lists, links, emphasis—with raw HTML tags and shortcodes forbidden), URL slugs (auto-derived from `contentType.identifierField` unless overridden by `sourceFieldId`), and formatted contact strings. |
| **Numeric & Temporal** | `integer`, `decimal`, `boolean`, `date`, `dateTime`, `time` | Exact integers, decimals (with precision/currency metadata), booleans, and ISO-8601 dates/times. |
| **Selection** | `enum` | Single or multi-select (`multiple: boolean`, default `false`) from an explicit list of `{ value, label }` options. |
| **Media & Assets** | `media` | Single or multi-asset/gallery (`multiple: boolean`, default `false`) reference to an image, video, vector icon, or document (`assets[].id`) with constraints on `allowedMediaKinds` (`image`, `video`, `document`, `vector`) and mandatory alt-text enforcement. |
| **Structural / Composite** | `object`, `repeater`, `flexibleBlocks` | Nested field groups (`object` with `subFields`), ordered repeatable lists of a sub-schema (`repeater` with `subFields`, e.g., metric cards or business hours), and polymorphic content blocks (`flexibleBlocks` with named `blocks: [{ id, label, fields }]`). To guarantee portability across CMSs with nesting limits (such as Strapi components and Contentful linked entry trees), composite fields MAY only contain scalar, `enum`, `media`, or `locationPoint` sub-fields (maximum composite nesting depth of 1). |
| **Geospatial** | `locationPoint` | Structured postal address (`street`, `city`, `region`, `postalCode`, `country`) and/or latitude/longitude coordinates (`lat`, `lng`). |

*(Note: Cross-entity references and taxonomy classifications are declared via explicit `relationships` and `taxonomies` rather than untyped ID strings.)*

### 6.3 Field Validation Rules

Fields support declarative `validation` constraints:
- `minLength`, `maxLength`, `pattern` (ECMA-262 regular expression with human-readable `patternMessage`)
- `min`, `max`, `step` (for numeric fields and `repeater` / multi-value `enum` / `media` item counts)
- `unique: true` (enforces uniqueness across all entries of the Content Type)
- `allowedMediaKinds`, `maxFileSizeBytes`, `aspectRatioHint` (for `media` fields)
- `allowedFormatting` (for `richText`, restricting allowed semantic marks/blocks)

### 6.4 Relationships (`relationships`)

Relationships connect two Content Types (or a Content Type to itself) with first-class relational semantics:
- **`id`**: Unique relationship identifier (e.g., `service-to-case-studies`).
- **`sourceContentTypeId` & `sourceFieldId`**: The owning Content Type and field name exposing the forward relation (and the sole side populated in `seedEntries`).
- **`targetContentTypeId` & `inverseFieldId`**: The target Content Type and optional inverse field name for bidirectional traversal in `dataBindings` (compiled to bidirectional foreign keys/junctions in relational CMSs such as Directus/Strapi, or reverse-reference queries such as `linkedFrom` / `references(^._id)` in document CMSs such as Contentful/Sanity).
- **`cardinality`**: `oneToOne`, `oneToMany`, `manyToOne`, or `manyToMany` (where `oneToOne` and `manyToOne` bind a single target record ID on `sourceFieldId`, and `oneToMany` and `manyToMany` bind an ordered array of target record IDs on `sourceFieldId`).
- **`required`**: Whether at least one linked target record is mandatory.
- **`minItems` / `maxItems`**: Bounds on linked collection size.
- **`onDelete`**: Referential integrity policy (`restrict`, `setNull`, `cascade`).

### 6.5 Taxonomies (`taxonomies`)

Taxonomies classify content across one or more Content Types (compiling to native taxonomy schemes in WordPress/Contentful or dedicated classification collections/documents in Sanity, Directus, and Strapi):
- **`id`**: Unique taxonomy identifier (e.g., `service-category`, `industry`, `department`).
- **`name` & `pluralName`**: Human labels.
- **`hierarchical`**: `true` for parent-child trees (e.g., Categories), `false` for flat tag sets.
- **`applicableContentTypes`**: Array of `contentTypeId`s that may be tagged with this taxonomy.
- **`selectionCardinality`**: `single` or `multiple`.
- **`terms`**: Optional seed/canonical taxonomy terms (`id`, `slug`, `label`, `description`, `parentId`).

### 6.6 Seed & Static Content Entries (`seedEntries`)

To support 100% deterministic initial site generation and previewing without requiring an already-populated external database, `contentModel` optionally includes `seedEntries`—canonical, schema-validated initial records keyed by `contentTypeId` and stable record `id`.

---

## 7. Component Model

The Component Model describes **what** visual and interactive sections compose a page, **why** they exist (intent), **what content** they bind to, and **how** they nest—without referencing HTML tags, CSS classes, or frontend framework components.

### 7.1 Component Definition & Intent Taxonomy

Every Component Instance placed on a Page or Template declares:
- **`id`**: Page-unique section/component instance ID (e.g., `home-hero`, `featured-services-grid`).
- **`componentType`**: A canonical semantic type from the SiteSpec Component Vocabulary.
- **`intent`**: Functional goal of this section (`brandIntroduction`, `valueProposition`, `trustBuilding`, `socialProof`, `leadCapture`, `navigationDiscovery`, `educationalContent`, `conversionAction`).
- **`variant`**: Abstract layout disposition (e.g., `split-media-right`, `centered-minimal`, `bento-grid-3col`, `carousel`, `accordion`).
- **`region`**: Target region in the Page Template (defaults to `main`).
- **`themeOverride`**: Optional semantic surface token override (`default`, `muted`, `inverse`, `brandAccent`).
- **`props`**: Static configuration parameters (headings, subheadings, layout density, item limits, CTA descriptors) conforming strictly to the closed per-component schema defined for that `componentType` (unrecognized keys in `props` are rejected; custom properties MUST be placed in `extensions`).
- **`dataBindings`**: Declarative query/binding rules connecting the component to `contentModel` entities, `business` properties, or `forms`, validated against the allowed binding slots for that `componentType`.
- **`slots`**: Named child component containers for composite components.
- **`emptyState`**: Deterministic fallback policy (`hideSection`, `showFallbackMessage`, `renderStaticPropsOnly`) when a dynamic data binding returns zero records.

### 7.2 Canonical Component Vocabulary (v1 Core Catalog)

SiteSpec v1 defines 16 core semantic component types grouped into 6 functional categories:

| Category | Canonical `componentType` Values | Semantic Purpose |
|----------|----------------------------------|------------------|
| **1. Hero & Header** | `hero-banner`, `page-header` | Primary above-the-fold value proposition with headline, supporting copy, media, trust badges, and primary/secondary CTAs; or interior page title header with breadcrumbs. |
| **2. Value & Feature Presentation** | `feature-grid`, `split-content`, `stats-band`, `process-steps` | Structured presentation of value propositions, image-plus-narrative splits, quantifiable business metrics, or numbered step-by-step workflows. |
| **3. Dynamic Collection Views** | `collection-grid`, `collection-featured`, `collection-detail-view` | Displays cards or detailed attributes bound to a `contentTypeId` (e.g., Services grid, Team directory, Case Study showcase) with sorting, filtering, and pagination rules. |
| **4. Trust & Social Proof** | `testimonial-showcase`, `logo-cloud`, `trust-badges` | Displays client quotes/ratings, partner/client logos, or industry certifications and guarantees. |
| **5. Conversion & Interaction** | `cta-banner`, `form-section`, `faq-accordion`, `location-directory` | Drives user action via high-contrast call-to-action blocks, bound declarative `forms`, collapsible Q&A sets, or interactive/listed branch locations. |
| **6. Narrative & Editorial** | `rich-text-block`, `media-gallery`, `pricing-table`, `comparison-matrix` | Long-form structured editorial content, curated media showcases, service tier breakdowns, or feature comparisons. |

### 7.3 Declarative Data Binding Contract (`dataBindings`)

Components never contain raw SQL, GraphQL queries, or REST URLs. Instead, `dataBindings` declare *intent*:

```yaml
dataBindings:
  items:
    source: "contentType"          # "contentType" | "currentPageItem" | "business" | "taxonomy" | "form"
    contentTypeId: "service"
    mode: "collection"             # "collection" | "single" | "related"
    filter:
      field: "featured"
      operator: "eq"               # "eq" | "neq" | "in" | "contains" | "exists"
      value: true
    sort:
      - field: "displayOrder"
        direction: "asc"
    limit: 6
    fieldMapping:                  # Maps abstract component slots to Content Type fields
      title: "title"
      summary: "shortSummary"
      icon: "serviceIcon"
      ctaUrl: "$route(service-detail)"
```

---

## 8. Design System Model

The Design System Model (`designSystem`) captures brand visual identity and layout rules using a technology-agnostic, token-based architecture aligned with the W3C Design Tokens Community Group (DTCG) conceptual model. It contains zero CSS selectors, Tailwind classes, Sass variables, or framework theme objects.

### 8.1 Brand Settings (`brand`)

- **`personality`**: Enumerated brand archetype descriptors (e.g., `["authoritative", "modern", "warm"]`).
- **`visualDensity`**: `spacious`, `balanced`, or `compact` (guides generator whitespace mapping).
- **`surfaceStyle`**: `flat`, `subtle-elevation`, `bordered`, or `glass`.
- **`cornerStyle`**: `sharp`, `rounded`, or `pill`.
- **`logos`**: References to primary, inverse, and monochrome logo assets with intrinsic aspect ratio and minimum clear-space metadata.

### 8.2 Colour System (`colors`)

Colours are defined in two tiers:
1. **Palette Primitives (`palette`)**: Named colour scales (e.g., `brandPrimary`, `brandSecondary`, `neutral`) expressed in canonical sRGB hex (`#RRGGBB`) or `oklch(...)` notation.
2. **Semantic Tokens (`semantic`)**: Intent-driven colour roles required by all components, supporting `light` (mandatory) and `dark` (optional) mode mappings:
   - **Surfaces**: `backgroundPrimary`, `backgroundSecondary`, `backgroundMuted`, `backgroundInverse`, `surfaceCard`, `surfaceOverlay`
   - **Typography / Foreground**: `textPrimary`, `textSecondary`, `textMuted`, `textInverse`, `textOnBrand`
   - **Interactive & Brand**: `actionPrimary`, `actionPrimaryHover`, `actionSecondary`, `linkDefault`, `focusRing`
   - **Borders & Dividers**: `borderSubtle`, `borderStrong`
   - **Feedback Status**: `statusSuccess`, `statusWarning`, `statusError`, `statusInfo`
- **Accessibility Contract**: `designSystem.colors.contrastTarget` specifies `"WCAG-AA"` (minimum 4.5:1 normal text, 3:1 large text) or `"WCAG-AAA"`. Validators can mathematically verify foreground/surface token pairs before code generation.

### 8.3 Typography System (`typography`)

- **`fontFamilies`**: Logical font roles (`heading`, `body`, `mono`, `accent`) specifying `name`, `fallbackStack` (`serif`, `sans-serif`, `monospace`), `source` (`system`, `webFont`, `selfHosted`), and allowed `weights` (e.g., `[400, 500, 600, 700]`).
- **`scale`**: Fluid or stepped typographic scale tokens (`xs`, `sm`, `base`, `lg`, `xl`, `2xl`, `3xl`, `4xl`, `display`) defining `fontSize` (in platform-neutral `rem` or `px` units), `lineHeight`, `letterSpacing`, and `fontWeight` for each semantic text style (`h1`–`h6`, `lead`, `body`, `bodySmall`, `caption`, `overline`, `button`).

### 8.4 Spacing, Sizing & Layout Grid (`spacing` & `layout`)

- **`spacing.baseUnit`**: Base spatial rhythm unit (e.g., `"4px"` or `"0.25rem"`) and named spacing tokens (`none`, `2xs`, `xs`, `sm`, `md`, `lg`, `xl`, `2xl`, `3xl`, `sectionY`, `sectionYLarge`).
- **`layout.maxContainerWidth`**: Maximum content container width (e.g., `"1280px"`), `gutter` width, and `columns` count (e.g., `12`).
- **`layout.breakpoints`**: Named responsive viewport thresholds (`sm`, `md`, `lg`, `xl`, `2xl`) expressed in viewport width pixels.

### 8.5 Elevation, Borders & Motion (`effects`)

- **`radii`**: Semantic corner radius tokens (`none`, `sm`, `md`, `lg`, `xl`, `full`).
- **`elevation`**: Semantic shadow/depth tokens (`none`, `xs`, `sm`, `md`, `lg`, `overlay`) defined via structured offset, blur, spread, and colour opacity primitives.
- **`motion`**: Duration tokens (`fast`, `normal`, `slow`), easing profiles (`standard`, `decelerate`, `accelerate`), and mandatory reduced-motion compliance (`respectReducedMotion: true`).

---

## 9. Extensibility Strategy

SiteSpec v1 is designed to endure for 5–10 years without breaking existing specifications as new frontend frameworks, CMS platforms, and web capabilities emerge.

### 9.1 Semantic Versioning of the Meta-Schema (`specVersion`)

The `specVersion` field follows strict `MAJOR.MINOR.PATCH` semantics:
- **`PATCH` (`1.0.x`)**: Clarifications, diagnostic refinements, or bug fixes in schema constraints that do not alter valid document structures.
- **`MINOR` (`1.x.0`)**: Backward-compatible additions—new optional top-level sections, new optional fields with safe defaults, new canonical `componentType` values, or new field types. Every `1.0.0` document MUST remain 100% valid under any `1.x.y` validator.
- **`MAJOR` (`2.0.0`)**: Structural reorganizations or removals of deprecated fields. Major transitions MUST be accompanied by a deterministic, lossless migration transform (`migrateSpec(v1) -> v2`).

### 9.2 Blueprint Revision Versioning (`metadata.revision`)

Independent of `specVersion`, each website's own specification tracks:
- `metadata.version`: Semantic version of that specific website's blueprint (e.g., `"1.4.0"`).
- `metadata.contentHash`: Deterministic SHA-256 digest of the canonicalized specification content (excluding volatile timestamps), guaranteeing immutable snapshot verification (`Constitution Section 6.2`).

### 9.3 Namespaced Extension Envelopes (`extensions` and `x-*`)

- Any major entity (`site`, `contentType`, `field`, `page`, `componentInstance`, `deploymentProfile`) MAY include an optional `extensions` map keyed by reverse-domain or vendor-prefixed namespaces (e.g., `extensions.analytics`, `extensions.commerce`, `extensions.adapterHints`).
- **Golden Rule of Extensions**: Extensions MAY provide supplementary hints or experimental metadata, but MUST NEVER contradict or override core SiteSpec fields. A generator that strips all `extensions` objects MUST still produce a complete, valid, functional website.

### 9.4 Capability Negotiation & Adapter Compatibility

- Generators and adapters declare a **Capability Manifest** (supported `specVersion` range, supported `componentType` vocabulary, supported `field` types, and supported `deploymentProfile` features).
- Before generation begins, the platform runs a deterministic **Capability Pre-Flight Check** comparing the features used in the SiteSpec document against the target adapter set. If a specification uses a capability unsupported by a chosen adapter, pre-flight fails with a clear diagnostic before any build steps execute (`Constitution Section 7.4`).

---

## 10. Generator Boundaries

To prevent architectural erosion, SiteSpec v1 enforces an absolute boundary between **canonical specification concerns ("What Exists")** and **generator/adapter implementation concerns ("How It Gets Implemented")**.

### 10.1 The "What Exists" vs. "How It Is Implemented" Matrix

| Domain Area | SiteSpec v1 Describes: *What Exists* (Canonical Truth) | Generators Decide: *How It Gets Implemented* (Derived Output) |
|-------------|--------------------------------------------------------|---------------------------------------------------------------|
| **Routing & Pages** | Logical URL paths, route patterns (`/services/{slug}`), page hierarchy, template region assignments, and SEO metadata contracts. | File-based router directory trees (`src/pages/...`, `app/...`), framework dynamic route syntax (`[slug].astro`, `[slug]/page.tsx`), and server rewrite files. |
| **Components & UI** | Semantic `componentType` (`hero-banner`), `variant`, `intent`, structured `props`, `dataBindings`, and `emptyState` behavior. | Astro/React/Svelte/11ty component source code, HTML/JSX markup, hydration strategy (`client:load`, `"use client"`), and responsive DOM structure. |
| **Content Schema** | Abstract `contentTypes`, canonical `fields`, `validation` rules, `taxonomies`, `relationships`, and `seedEntries`. | WordPress `register_post_type` PHP calls, deterministic ACF field group JSON (`group_*`, `field_*`), Sanity/Strapi/Directus/Contentful schema migrations, and seed importers. |
| **Data Fetching** | Declarative `dataBindings` specifying target `contentTypeId`, filter predicates, sort order, limit, and `fieldMapping`. | WPGraphQL queries, Relay connection pagination fragments, Sanity GROQ queries, REST endpoint clients, type-safe response mappers, and build/runtime caching resolvers. |
| **Styling & Design** | W3C-aligned semantic colour tokens, typography scales, spacing units, breakpoints, structured elevation/motion tokens, and WCAG contrast targets. | CSS custom property stylesheets (`:root`), `tailwind.config.*`, PostCSS pipelines, CSS-in-JS themes, and webfont `@font-face` bundle loaders. |
| **Forms & Actions** | Form field definitions, validation rules, consent checkboxes, and high-level submission intent (`leadCapture`, `contactInquiry`). | Server action/endpoint handlers, CSRF tokens, spam/turnstile middleware, webhook/email transport code, and client-side validation state. |
| **Deployment** | Abstract `deploymentProfiles` (`renderingMode`, `requiredCapabilities`, `redirects`, `securityPosture`). | `wrangler.toml`, Cloudflare Workers/Pages config, `vercel.json`, Dockerfiles, Nginx configs, and CI/CD pipelines. |

### 10.2 Decoupled Generator Responsibilities Across the 4 Adapter Domains

After a SiteSpec v1 document passes validation and is normalized into the **Intermediate Representation (IR)**, four independent generator roles consume the IR without cross-adapter coupling (`Constitution Sections 4.1, 7, 8`):

1. **CMS Schema & Seed Generator (`CMSAdapter`)**:
   - **Reads**: `site.locales`, `business`, `contentModel` (`contentTypes`, `fields`, `taxonomies`, `relationships`, `seedEntries`), `assets`.
   - **Decides**: How to provision content types/collections, native or collection-based taxonomies, forward/inverse relation storage, deterministic field IDs, and idempotent seed content import.
2. **Data-Layer & Query Generator (`DataLayerAdapter`)**:
   - **Reads**: `contentModel` schemas + `pages[].sections[].dataBindings` + `forms`.
   - **Decides**: How to expose the CMS schema over the wire (e.g., WPGraphQL type registration, GROQ, or REST) and emits typed data-fetcher modules (`fetchPageData(pageId, params)`) that return normalized domain objects matching each component's `fieldMapping`.
3. **Frontend Application Generator (`FrontendAdapter`)**:
   - **Reads**: `site`, `business`, `designSystem`, `pageTemplates`, `pages`, `navigation`, `forms`, `assets`, and the typed data-fetcher contract from `DataLayerAdapter`.
   - **Decides**: Framework project scaffolding, file-system routing, layout/template composition, concrete component rendering for the 16 canonical `componentType`s, CSS token compilation, and SEO/JSON-LD `<head>` emission.
4. **Deployment & Provisioning Generator (`DeploymentAdapter`)**:
   - **Reads**: `site`, `deploymentProfiles`, and the build output manifest from `FrontendAdapter` / `CMSAdapter`.
   - **Decides**: Edge/server runtime configuration, HTTP redirect rules, CSP/security header policies, webhook rebuild triggers, and hosting provider manifests.

### 10.3 Generator Execution Invariants

- **Pure Deterministic Compilation**: Every generator operates as a pure function `generate(validatedSpecSnapshot, adapterConfig) -> ArtifactBundle` with zero unpinned network calls, zero ambient state dependencies, and zero LLM code-generation calls at build time (`Constitution Section 7.1`).
- **Provenance & Do-Not-Edit Headers**: Every generated file and CMS schema artifact embeds machine-readable provenance metadata (`specId`, `specVersion`, `contentHash`, `generatorId`, `generatorVersion`) so regeneration remains idempotent and auditable (`Constitution Section 7.3`).

---

## 11. Validation Rules

Every SiteSpec v1 document MUST pass a deterministic **Three-Stage Validation Pipeline** before it can be marked `approved` or passed to any generator. Diagnostics carry a two-tier severity (`error` or `warning`): zero `error` diagnostics are required for `approved` status and website generation, whereas `warning` diagnostics surface non-fatal quality advisories during authoring and review.

### Stage 1: Structural & Syntactic Validation (`VAL-SYN`)

- **`VAL-SYN-001` (Required Root Sections)**: Document MUST contain `specVersion`, `metadata`, `site`, `business`, `designSystem`, `contentModel`, `pageTemplates`, `pages`, and `navigation`.
- **`VAL-SYN-002` (Schema Version Compatibility)**: `specVersion` MUST be a valid semantic version matching `^1.0.0`.
- **`VAL-SYN-003` (Identifier Format)**: All entity `id` fields (`contentType.id`, `page.id`, `pageTemplate.id`, `taxonomy.id`, `relationship.id`, `form.id`, `component.id`) MUST match `^[a-z][a-z0-9-]{1,62}[a-z0-9]$` and field `id`s MUST match `^[a-z][a-zA-Z0-9]{1,63}$`.
- **`VAL-SYN-004` (Strict Enumerations, Types & Per-Component Contracts)**: All `kind`, `type`, `cardinality`, `intent`, and token values MUST match the canonical SiteSpec v1 enumerations; `object` and `repeater` fields MUST declare non-empty `subFields`, `flexibleBlocks` fields MUST declare non-empty `blocks: [{ id, label, fields }]`, and composite sub-fields MUST NOT nest further composite types (`object`, `repeater`, `flexibleBlocks`); every component instance's `props` and `dataBindings` MUST conform strictly to the closed schema for its declared `componentType`; unknown keys outside `extensions` MUST be rejected.
- **`VAL-SYN-005` (Prohibited Implementation Leakage & Raw HTML)**: Any specification containing implementation-coupled keys or values—including `astro_*`, `acf_*`, `wordpress_*`, `wp_*`, `graphql_*`, `cloudflare_*`, `tailwind_*`, raw HTML tags in `richText`/text fields, `<script>` tags, PHP snippets, GraphQL query documents, framework directives (`client:load`, `use client`, `v-if`, `className`), or ACF internal keys (`field_`, `group_`)—MUST fail validation immediately.

### Stage 2: Referential Integrity Validation (`VAL-REF`)

- **`VAL-REF-001` (Global & Scoped ID Uniqueness)**: IDs within `contentTypes`, `taxonomies`, `relationships`, `pageTemplates`, `pages`, `navigation`, `forms`, and `assets` MUST be globally unique within their respective collections. Field IDs MUST be unique within their parent `contentType` or `form`, and component instance IDs MUST be unique within their parent `page` or `pageTemplate`.
- **`VAL-REF-002` (Cross-Entity Reference Resolution)**:
  - Every `page.templateId` MUST resolve to a defined `pageTemplates[].id`.
  - Every `page.parentId` and `page.breadcrumbParentId` MUST resolve to an existing `pages[].id`.
  - Every `page.contentTypeId` (on `collectionIndex` / `collectionDetail` pages) and `component.dataBindings.*.contentTypeId` MUST resolve to an existing `contentModel.contentTypes[].id`.
  - Every `contentType.taxonomies[]` and `page.taxonomyId` MUST resolve to an existing `contentModel.taxonomies[].id`.
  - Every `relationship.sourceContentTypeId` and `targetContentTypeId` MUST resolve to existing `contentModel.contentTypes[].id`s.
  - Every `navigationItem` with `targetType: "page"` MUST resolve `pageId` to an existing `pages[].id` of kind `static` or `collectionIndex`.
  - Every `form-section` component MUST resolve its `formId` binding to an existing `forms[].id`.
  - Every `assetId` reference across `business`, `designSystem`, `pages`, or `seedEntries` MUST resolve to an existing `assets[].id` when `assets` is populated.
- **`VAL-REF-003` (Field Mapping Resolution)**: Every field referenced in `component.dataBindings.*.fieldMapping`, `filter.field`, or `sort[].field` MUST exist on the bound `contentType` or its declared `relationships`.
- **`VAL-REF-004` (Acyclic Graph Enforcement)**: `page.parentId` chains, `navigationItem.children` trees, and hierarchical `taxonomy.terms` parent chains MUST be strictly acyclic (DAGs/trees with zero loops).

### Stage 3: Domain Consistency & Semantic Validation (`VAL-CON`)

- **`VAL-CON-001` (Single Homepage Invariant)**: Exactly one page in `pages` MUST declare `isHome: true` and `path: "/"`, and its `kind` MUST be `static`.
- **`VAL-CON-002` (Route Uniqueness & Disambiguation)**: No two `static` or `collectionIndex` pages MAY share the same normalized `path`. Dynamic `routePattern`s (e.g., `"/services/{slug}"`) MUST NOT collide ambiguously with other dynamic route patterns at the same path prefix.
- **`VAL-CON-003` (Routeable Content Type Completeness)**: If a Content Type has `routeable: true`, there MUST be at least one `collectionDetail` page bound to that `contentTypeId`, and the Content Type MUST define a valid `slugField`.
- **`VAL-CON-004` (Locale Consistency)**: `site.locales.default` MUST be a valid BCP-47 language tag (e.g., `"en-GB"`, `"en-US"`) and MUST be included in `site.locales.supported`; all text values inside the v1.0 specification MUST be plain scalar strings in `site.locales.default`.
- **`VAL-CON-005` (Design Token Completeness & Accessibility)**: `designSystem.colors.semantic.light` MUST define all mandatory surface, text, action, and border tokens, and every primary text-on-surface pair (`textPrimary` on `backgroundPrimary`, `textPrimary` on `surfaceCard`, `textOnBrand` on `actionPrimary`) MUST meet or exceed the declared `contrastTarget` (`WCAG-AA` minimum 4.5:1).
- **`VAL-CON-006` (Seed Entry Conformance)**: Every entry in `contentModel.seedEntries` MUST satisfy the `required`, `type`, `validation`, and `relationship` constraints of its parent `contentType`.
- **`VAL-CON-007` (Advisory Quality Warnings — Non-Blocking `warning` Severity)**: Unreferenced entries in `assets[]`, `collection` Content Types with zero `seedEntries`, and page `seo.description` values outside the recommended 50–160 character range MUST emit `warning` diagnostics without blocking `approved` status or generation.

---

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: SiteSpec v1 MUST define a self-contained, declarative schema (`specVersion: "1.0.0"`) capable of representing a complete multi-page business website without embedding framework, CMS, query language, or cloud provider implementation details.
- **FR-002**: SiteSpec v1 MUST enforce the 9 mandatory root sections (`specVersion`, `metadata`, `site`, `business`, `designSystem`, `contentModel`, `pageTemplates`, `pages`, `navigation`) and support the 4 optional root sections (`forms`, `assets`, `deploymentProfiles`, `extensions`).
- **FR-003**: The `site` and `business` sections MUST capture organizational identity, value proposition, target audiences, conversion goals, locales (with all v1.0 specification text authored as plain scalar strings in `site.locales.default`), global SEO defaults, physical/service locations, contact channels, and trust signals.
- **FR-004**: The `contentModel` section MUST support `collection` and `singleton` Content Types, the 18 canonical platform-neutral field types, declarative field validation rules, hierarchical and flat `taxonomies`, explicit `relationships` with cardinality and referential integrity policies, and optional validated `seedEntries`.
- **FR-005**: The `pageTemplates` and `pages` sections MUST support `static`, `collectionIndex`, `collectionDetail`, `taxonomyArchive`, and `system` page kinds, explicit URL path/slug and dynamic route pattern rules, SEO metadata templates, and ordered component composition across template regions.
- **FR-006**: The Component Model MUST represent page sections through the 16 canonical semantic `componentType` definitions, enforcing a strict, closed per-component schema for `props` and `dataBindings` (with filters, sorting, limits, and field mappings) validated at Stage 1 (`VAL-SYN`), alongside component `intent`, `variant`, nested `slots`, and `emptyState` behavior.
- **FR-007**: The `designSystem` section MUST express brand identity, colour palettes, semantic light/dark colour tokens, WCAG contrast targets, typography roles and fluid/stepped scales, spacing rhythms, responsive grid breakpoints, elevation/radius tokens, and reduced-motion preferences without CSS framework coupling.
- **FR-008**: SiteSpec v1 MUST support deterministic three-stage validation (`VAL-SYN`, `VAL-REF`, `VAL-CON`) with two-tier diagnostic severity (`error` and `warning`) that produces path-addressed diagnostics, requiring zero `error`s before a specification can be marked `approved` or passed to a generator.
- **FR-009**: SiteSpec v1 MUST support non-breaking evolution via Semantic Versioning (`specVersion`), content-addressed snapshot hashes (`metadata.contentHash`), namespaced `extensions` envelopes, and generator capability pre-flight checks.

### Key Entities

- **SiteSpec Document (`SiteSpec`)**: Root aggregate and immutable unit of versioning, validation, approval, and regeneration.
- **Metadata (`Metadata`)**: Document governance header (`id`, `version`, `status`, `contentHash`, `createdAt`, `updatedAt`, `approvedBy`).
- **Site (`Site`)**: Digital property settings (`name`, `tagline`, `primaryDomain`, `locales`, `goals`, `audiences`, `seo`, `compliance`).
- **Business (`Business`)**: Organization context (`legalName`, `brandName`, `industry`, `summary`, `valueProposition`, `brandVoice`, `contacts`, `locations`, `trustSignals`, `socialProfiles`).
- **DesignSystem (`DesignSystem`)**: Visual token contract (`brand`, `colors`, `typography`, `spacing`, `layout`, `effects`).
- **ContentType (`ContentType`)**: Domain entity schema (`id`, `kind`, `routeable`, `fields`, `taxonomies`, `publishingPolicy`).
- **Field (`Field`)**: Typed attribute contract (`id`, `type`, `required`, `localized`, `validation`, `defaultValue`).
- **Taxonomy (`Taxonomy`)**: Classification tree or tag vocabulary (`id`, `hierarchical`, `applicableContentTypes`, `terms`).
- **Relationship (`Relationship`)**: Explicit inter-entity link (`id`, `sourceContentTypeId`, `targetContentTypeId`, `cardinality`, `onDelete`).
- **PageTemplate (`PageTemplate`)**: Reusable structural layout (`id`, `regions`, `chrome`, `pinnedComponents`).
- **Page (`Page`)**: Routable view blueprint (`id`, `kind`, `path`, `templateId`, `seo`, `sections`).
- **ComponentInstance (`ComponentInstance`)**: Semantic section unit (`id`, `componentType`, `intent`, `variant`, `props`, `dataBindings`, `emptyState`).
- **Navigation (`Navigation`)**: Named menu hierarchy (`id`, `placement`, `items`).
- **Form (`Form`)**: Declarative user input contract (`id`, `intent`, `fields`, `consent`, `submissionPolicy`).
- **DeploymentProfile (`DeploymentProfile`)**: Vendor-neutral delivery profile (`id`, `renderingMode`, `redirects`, `requiredCapabilities`).

---

## 12. Example Specification

Below is a complete, valid **SiteSpec v1 (`1.0.0`)** document for **Veridian Peak Advisory**, a fictional B2B sustainability and engineering consultancy with multiple services, case studies, team members, regional offices, taxonomies, relational data bindings, and a conversion consultation form.

```yaml
$schema: "https://schemas.sitespec.org/v1/sitespec.schema.json"
specVersion: "1.0.0"

metadata:
  id: "sitespec-veridian-peak-advisory"
  version: "1.0.0"
  status: "approved"
  createdAt: "2026-10-28T09:00:00Z"
  updatedAt: "2026-10-28T10:30:00Z"
  contentHash: "sha256:245578062e9d2757628ccc6f3a8c6838318afa33b32899f6d700ffbedbc4c9da"
  authors:
    - name: "Platform Architecture Team"
      role: "Specification Architect"
  approval:
    approvedBy: "Elena Rostova, Managing Partner"
    approvedAt: "2026-10-28T10:30:00Z"
  description: "Canonical production website specification for Veridian Peak Advisory."

site:
  id: "veridian-peak-web"
  name: "Veridian Peak Advisory"
  tagline: "Engineering Net-Zero Industrial Resilience"
  primaryDomain: "https://www.veridianpeak.example.com"
  locales:
    default: "en-GB"
    supported:
      - "en-GB"
  audiences:
    - id: "industrial-executives"
      name: "VP of Operations & Chief Sustainability Officers"
      needs:
        - "Quantifiable decarbonization roadmaps with positive ROI"
        - "Regulatory compliance across UK and EU industrial mandates"
    - id: "facility-directors"
      name: "Manufacturing Plant & Grid Infrastructure Directors"
      needs:
        - "Turnkey microgrid and thermal recovery engineering"
  goals:
    - id: "primary-consultation-booking"
      name: "Schedule Technical Discovery Assessment"
      priority: "primary"
      targetPageId: "page-contact"
      targetFormId: "form-discovery-request"
    - id: "case-study-validation"
      name: "Demonstrate Proven Industrial Decarbonization ROI"
      priority: "secondary"
      targetPageId: "page-case-studies-index"
  seo:
    titleTemplate: "{page.title} | Veridian Peak Advisory"
    defaultDescription: "Veridian Peak Advisory partners with industrial manufacturers to engineer profitable decarbonization, thermal recovery, and microgrid systems."
    defaultOpenGraphImageAssetId: "asset-og-default"
    robotsDefault:
      index: true
      follow: true
    structuredDataTypes:
      - "Organization"
      - "ProfessionalService"
  compliance:
    privacyPolicyPageId: "page-privacy"
    cookieConsentRequired: true
    accessibilityTarget: "WCAG-2.1-AA"

business:
  legalName: "Veridian Peak Advisory Ltd"
  brandName: "Veridian Peak"
  industry: "Industrial Sustainability & Energy Engineering Consultancy"
  foundedYear: 2016
  summary: "Specialist engineering consultancy delivering industrial decarbonization, waste-heat recovery, and resilient microgrid architecture across Europe."
  valueProposition: "We cut industrial energy intensity by 25–42% within 18 months through capital-grade engineering rather than slide-deck theory."
  brandVoice:
    tone:
      - "authoritative"
      - "evidence-driven"
      - "pragmatic"
    styleGuidelines:
      - "Lead with quantified engineering metrics (MWh saved, tonnage reduced, payback period)."
      - "Avoid vague greenwashing buzzwords; use precise technical terminology."
  contacts:
    primaryEmail: "enquiries@veridianpeak.example.com"
    primaryPhone: "+44 20 7946 0192"
    pressEmail: "media@veridianpeak.example.com"
  socialProfiles:
    - platform: "linkedin"
      url: "https://www.linkedin.com/company/veridian-peak-example"
  trustSignals:
    - id: "trust-iso-14001"
      label: "ISO 14001 & ISO 50001 Lead Auditors"
      category: "certification"
    - id: "trust-chartered-engineers"
      label: "Chartered Energy Institute Practice"
      category: "accreditation"
    - id: "trust-abated-carbon"
      label: "1.4M+ Tonnes CO2e Abated Across 85 Industrial Sites"
      category: "metric"

assets:
  - id: "asset-logo-primary"
    kind: "vector"
    logicalPath: "brand/veridian-logo-primary.svg"
    altText: "Veridian Peak Advisory crest and wordmark"
    dimensions: { width: 220, height: 48 }
  - id: "asset-logo-inverse"
    kind: "vector"
    logicalPath: "brand/veridian-logo-inverse.svg"
    altText: "Veridian Peak Advisory white wordmark"
    dimensions: { width: 220, height: 48 }
  - id: "asset-hero-turbine"
    kind: "image"
    logicalPath: "media/industrial-thermal-grid.jpg"
    altText: "High-efficiency industrial heat recovery exchangers inside a modern manufacturing facility"
    dimensions: { width: 1920, height: 1080 }
  - id: "asset-og-default"
    kind: "image"
    logicalPath: "media/veridian-og-card.jpg"
    altText: "Veridian Peak Advisory — Engineering Net-Zero Industrial Resilience"
    dimensions: { width: 1200, height: 630 }

designSystem:
  brand:
    personality:
      - "authoritative"
      - "precision-engineered"
      - "sustainable"
    visualDensity: "spacious"
    surfaceStyle: "bordered"
    cornerStyle: "rounded"
    logos:
      primaryAssetId: "asset-logo-primary"
      inverseAssetId: "asset-logo-inverse"
  colors:
    contrastTarget: "WCAG-AA"
    palette:
      forest:
        "950": "#071F18"
        "900": "#0D3328"
        "800": "#144D3C"
        "700": "#1B6650"
        "600": "#248267"
        "100": "#E3F5EE"
      amber:
        "600": "#C97A10"
        "500": "#E5921F"
        "100": "#FDF3E1"
      slate:
        "950": "#0B1114"
        "800": "#233038"
        "600": "#4A5A65"
        "400": "#7B8C98"
        "200": "#D5DEE4"
        "100": "#EEF3F6"
        "50": "#F8FAFC"
      white: "#FFFFFF"
    semantic:
      light:
        backgroundPrimary: "#F8FAFC"
        backgroundSecondary: "#EEF3F6"
        backgroundMuted: "#E3F5EE"
        backgroundInverse: "#071F18"
        surfaceCard: "#FFFFFF"
        surfaceOverlay: "#0B1114"
        textPrimary: "#0B1114"
        textSecondary: "#233038"
        textMuted: "#4A5A65"
        textInverse: "#F8FAFC"
        textOnBrand: "#FFFFFF"
        actionPrimary: "#0D3328"
        actionPrimaryHover: "#144D3C"
        actionSecondary: "#C97A10"
        linkDefault: "#0D3328"
        focusRing: "#248267"
        borderSubtle: "#D5DEE4"
        borderStrong: "#7B8C98"
        statusSuccess: "#1B6650"
        statusWarning: "#C97A10"
        statusError: "#B42318"
        statusInfo: "#1D4ED8"
  typography:
    fontFamilies:
      heading:
        name: "Plus Jakarta Sans"
        fallbackStack: "sans-serif"
        source: "webFont"
        weights: [600, 700]
      body:
        name: "Inter"
        fallbackStack: "sans-serif"
        source: "webFont"
        weights: [400, 500, 600]
      mono:
        name: "JetBrains Mono"
        fallbackStack: "monospace"
        source: "webFont"
        weights: [500]
    scale:
      display: { fontSize: "3.5rem", lineHeight: "1.1", letterSpacing: "-0.02em", fontWeight: 700 }
      h1:      { fontSize: "2.75rem", lineHeight: "1.15", letterSpacing: "-0.02em", fontWeight: 700 }
      h2:      { fontSize: "2.125rem", lineHeight: "1.2", letterSpacing: "-0.015em", fontWeight: 700 }
      h3:      { fontSize: "1.5rem", lineHeight: "1.3", letterSpacing: "-0.01em", fontWeight: 600 }
      h4:      { fontSize: "1.25rem", lineHeight: "1.4", letterSpacing: "0em", fontWeight: 600 }
      lead:    { fontSize: "1.25rem", lineHeight: "1.6", letterSpacing: "0em", fontWeight: 400 }
      body:    { fontSize: "1.0rem", lineHeight: "1.65", letterSpacing: "0em", fontWeight: 400 }
      bodySmall: { fontSize: "0.875rem", lineHeight: "1.5", letterSpacing: "0em", fontWeight: 400 }
      caption: { fontSize: "0.75rem", lineHeight: "1.4", letterSpacing: "0.02em", fontWeight: 500 }
      overline: { fontSize: "0.75rem", lineHeight: "1.4", letterSpacing: "0.08em", fontWeight: 600 }
      button:  { fontSize: "0.9375rem", lineHeight: "1.2", letterSpacing: "0.01em", fontWeight: 600 }
  spacing:
    baseUnit: "0.25rem"
    tokens:
      none: "0rem"
      xs: "0.5rem"
      sm: "0.75rem"
      md: "1.25rem"
      lg: "2.0rem"
      xl: "3.0rem"
      "2xl": "4.5rem"
      sectionY: "5.5rem"
      sectionYLarge: "7.5rem"
  layout:
    maxContainerWidth: "1280px"
    columns: 12
    gutter: "1.5rem"
    breakpoints:
      sm: 640
      md: 768
      lg: 1024
      xl: 1280
      "2xl": 1536
  effects:
    radii:
      none: "0px"
      sm: "4px"
      md: "8px"
      lg: "12px"
      full: "9999px"
    elevation:
      none: { offsetY: "0px", blur: "0px", spread: "0px", color: "#0B1114", opacity: 0 }
      sm:   { offsetY: "1px", blur: "3px", spread: "0px", color: "#0B1114", opacity: 0.08 }
      md:   { offsetY: "6px", blur: "16px", spread: "0px", color: "#0B1114", opacity: 0.10 }
      lg:   { offsetY: "16px", blur: "32px", spread: "0px", color: "#0B1114", opacity: 0.12 }
    motion:
      durations:
        fast: "150ms"
        normal: "250ms"
        slow: "400ms"
      easingProfile: "standard"
      respectReducedMotion: true

contentModel:
  taxonomies:
    - id: "industry-sector"
      name: "Industry Sector"
      pluralName: "Industry Sectors"
      hierarchical: false
      applicableContentTypes: ["case-study", "service"]
      selectionCardinality: "multiple"
      terms:
        - { id: "term-steel-metals", slug: "steel-and-metals", label: "Steel & Specialty Metals" }
        - { id: "term-food-beverage", slug: "food-and-beverage", label: "Food & Beverage Processing" }
        - { id: "term-chemicals", slug: "specialty-chemicals", label: "Specialty Chemicals" }
    - id: "practice-area"
      name: "Practice Area"
      pluralName: "Practice Areas"
      hierarchical: true
      applicableContentTypes: ["service", "team-member"]
      selectionCardinality: "single"
      terms:
        - { id: "term-thermal", slug: "thermal-systems", label: "Thermal Recovery Systems" }
        - { id: "term-microgrids", slug: "industrial-microgrids", label: "Industrial Microgrids" }
        - { id: "term-compliance", slug: "carbon-strategy", label: "Carbon Strategy & Compliance" }

  contentTypes:
    - id: "service"
      name: "Service"
      pluralName: "Services"
      kind: "collection"
      routeable: true
      identifierField: "title"
      slugField: "slug"
      taxonomies: ["practice-area", "industry-sector"]
      publishingPolicy:
        supportsDrafts: true
        defaultSort: { field: "displayOrder", direction: "asc" }
      fields:
        - { id: "title", label: "Service Title", type: "shortText", required: true, validation: { minLength: 5, maxLength: 90 } }
        - { id: "slug", label: "URL Slug", type: "slug", required: true, validation: { unique: true } }
        - { id: "shortSummary", label: "Executive Summary", type: "longText", required: true, validation: { maxLength: 220 } }
        - { id: "body", label: "Technical Overview", type: "richText", required: true }
        - { id: "typicalPaybackMonths", label: "Typical Payback (Months)", type: "integer", required: true, validation: { min: 1, max: 120 } }
        - { id: "featured", label: "Featured on Homepage", type: "boolean", required: true, defaultValue: false }
        - { id: "displayOrder", label: "Display Order", type: "integer", required: true, defaultValue: 10 }
        - id: "deliverables"
          label: "Key Engineering Deliverables"
          type: "repeater"
          required: true
          validation: { min: 2, max: 8 }
          subFields:
            - { id: "title", label: "Deliverable Name", type: "shortText", required: true }
            - { id: "description", label: "Deliverable Scope", type: "longText", required: true }

    - id: "case-study"
      name: "Case Study"
      pluralName: "Case Studies"
      kind: "collection"
      routeable: true
      identifierField: "title"
      slugField: "slug"
      taxonomies: ["industry-sector"]
      publishingPolicy:
        supportsDrafts: true
        defaultSort: { field: "publishedDate", direction: "desc" }
      fields:
        - { id: "title", label: "Project Title", type: "shortText", required: true }
        - { id: "slug", label: "URL Slug", type: "slug", required: true, validation: { unique: true } }
        - { id: "clientName", label: "Client Descriptor", type: "shortText", required: true }
        - { id: "publishedDate", label: "Completion Date", type: "date", required: true }
        - { id: "challenge", label: "Operational Challenge", type: "richText", required: true }
        - { id: "solution", label: "Engineered Solution", type: "richText", required: true }
        - { id: "featured", label: "Featured Case Study", type: "boolean", required: true, defaultValue: false }
        - id: "impactMetrics"
          label: "Verified Impact Metrics"
          type: "repeater"
          required: true
          validation: { min: 2, max: 4 }
          subFields:
            - { id: "metricValue", label: "Metric Value", type: "shortText", required: true }
            - { id: "metricLabel", label: "Metric Label", type: "shortText", required: true }

    - id: "team-member"
      name: "Team Member"
      pluralName: "Team Members"
      kind: "collection"
      routeable: false
      identifierField: "fullName"
      taxonomies: ["practice-area"]
      publishingPolicy:
        supportsDrafts: false
        defaultSort: { field: "seniorityOrder", direction: "asc" }
      fields:
        - { id: "fullName", label: "Full Name", type: "shortText", required: true }
        - { id: "roleTitle", label: "Role / Partner Title", type: "shortText", required: true }
        - { id: "credentials", label: "Chartered Credentials", type: "shortText", required: false }
        - { id: "bio", label: "Professional Biography", type: "longText", required: true, validation: { maxLength: 600 } }
        - { id: "linkedinUrl", label: "LinkedIn Profile URL", type: "url", required: false }
        - { id: "seniorityOrder", label: "Display Order", type: "integer", required: true, defaultValue: 10 }

    - id: "testimonial"
      name: "Testimonial"
      pluralName: "Testimonials"
      kind: "collection"
      routeable: false
      identifierField: "authorName"
      publishingPolicy:
        supportsDrafts: false
        defaultSort: { field: "verifiedDate", direction: "desc" }
      fields:
        - { id: "quote", label: "Client Quote", type: "longText", required: true, validation: { minLength: 30, maxLength: 500 } }
        - { id: "authorName", label: "Author Name", type: "shortText", required: true }
        - { id: "authorRole", label: "Author Role", type: "shortText", required: true }
        - { id: "companyName", label: "Company Name", type: "shortText", required: true }
        - { id: "verifiedDate", label: "Verification Date", type: "date", required: true }
        - { id: "featured", label: "Featured Quote", type: "boolean", required: true, defaultValue: true }

    - id: "location"
      name: "Office Location"
      pluralName: "Office Locations"
      kind: "collection"
      routeable: false
      identifierField: "city"
      publishingPolicy:
        supportsDrafts: false
        defaultSort: { field: "city", direction: "asc" }
      fields:
        - { id: "city", label: "City Name", type: "shortText", required: true }
        - { id: "country", label: "Country", type: "shortText", required: true }
        - { id: "address", label: "Street Address & Coordinates", type: "locationPoint", required: true }
        - { id: "phone", label: "Direct Office Phone", type: "phone", required: true }
        - { id: "email", label: "Regional Email", type: "email", required: true }

  relationships:
    - id: "rel-case-study-services"
      sourceContentTypeId: "case-study"
      sourceFieldId: "relatedServices"
      targetContentTypeId: "service"
      inverseFieldId: "caseStudies"
      cardinality: "manyToMany"
      required: true
      minItems: 1
      onDelete: "restrict"
    - id: "rel-case-study-testimonial"
      sourceContentTypeId: "case-study"
      sourceFieldId: "clientTestimonial"
      targetContentTypeId: "testimonial"
      inverseFieldId: "caseStudy"
      cardinality: "oneToOne"
      required: false
      onDelete: "setNull"
    - id: "rel-service-lead-partner"
      sourceContentTypeId: "service"
      sourceFieldId: "leadPartner"
      targetContentTypeId: "team-member"
      inverseFieldId: "ledServices"
      cardinality: "manyToOne"
      required: true
      onDelete: "restrict"
    - id: "rel-team-member-location"
      sourceContentTypeId: "team-member"
      sourceFieldId: "officeLocation"
      targetContentTypeId: "location"
      inverseFieldId: "teamMembers"
      cardinality: "manyToOne"
      required: true
      onDelete: "restrict"

  seedEntries:
    location:
      - id: "loc-london"
        city: "London"
        country: "United Kingdom"
        address:
          street: "42 Bishopsgate, Level 18"
          postalCode: "EC2N 4AH"
          lat: 51.5155
          lng: -0.0815
        phone: "+44 20 7946 0192"
        email: "london@veridianpeak.example.com"
      - id: "loc-munich"
        city: "Munich"
        country: "Germany"
        address:
          street: "Maximilianstraße 35"
          postalCode: "80539"
          lat: 48.1391
          lng: 11.5802
        phone: "+49 89 1234 5678"
        email: "munich@veridianpeak.example.com"
    team-member:
      - id: "tm-elena-rostova"
        fullName: "Dr. Elena Rostova"
        roleTitle: "Managing Partner & Head of Thermal Systems"
        credentials: "CEng, FEI, PhD Thermodynamics"
        bio: "20 years leading industrial heat-recovery and steam-network optimization across European steel and chemical plants."
        seniorityOrder: 1
        taxonomies:
          practice-area: "term-thermal"
        officeLocation: "loc-london"
    service:
      - id: "srv-waste-heat-recovery"
        title: "High-Temperature Waste Heat Recovery"
        slug: "waste-heat-recovery"
        shortSummary: "Capture and valorize flue-gas and furnace exhaust streams into process steam or on-site Organic Rankine Cycle power."
        body: "We engineer closed-loop thermal capture systems for continuous-process kilns, furnaces, and boilers."
        typicalPaybackMonths: 16
        featured: true
        displayOrder: 1
        taxonomies:
          practice-area: "term-thermal"
          industry-sector: ["term-steel-metals", "term-chemicals"]
        leadPartner: "tm-elena-rostova"
        deliverables:
          - title: "Pinch Analysis & Mass-Energy Balance"
            description: "Full thermodynamic instrumentation and hourly heat-flux modelling."
          - title: "Turnkey EPC Specification"
            description: "Vendor-neutral tender documentation and commissioning supervision."
    testimonial:
      - id: "test-nordstahl"
        quote: "Veridian Peak reduced our annealing line natural gas consumption by 34% with a verified 14-month capital payback."
        authorName: "Markus Vance"
        authorRole: "VP of Manufacturing Operations"
        companyName: "NordStahl Precision Metals GmbH"
        verifiedDate: "2026-06-15"
        featured: true
    case-study:
      - id: "cs-nordstahl-heat-recovery"
        title: "34% Gas Reduction at NordStahl Continuous Annealing Plant"
        slug: "nordstahl-annealing-heat-recovery"
        clientName: "NordStahl Precision Metals GmbH"
        publishedDate: "2026-07-01"
        challenge: "High flue-gas exhaust temperatures (620°C) were vented directly to stack during 24/7 strip annealing."
        solution: "Engineered a two-stage recuperative heat exchanger feeding pre-heated combustion air and district hot water."
        featured: true
        taxonomies:
          industry-sector: ["term-steel-metals"]
        relatedServices: ["srv-waste-heat-recovery"]
        clientTestimonial: "test-nordstahl"
        impactMetrics:
          - { metricValue: "34%", metricLabel: "Reduction in Natural Gas Consumption" }
          - { metricValue: "14 Mos", metricLabel: "Simple Capital Payback Period" }
          - { metricValue: "18,400 t", metricLabel: "Annual CO2e Emissions Abated" }

pageTemplates:
  - id: "tpl-standard-marketing"
    name: "Standard Marketing Page"
    regions:
      - { id: "header", disposition: "fullBleed" }
      - { id: "hero", disposition: "fullBleed" }
      - { id: "main", disposition: "contained" }
      - { id: "beforeFooter", disposition: "fullBleed" }
      - { id: "footer", disposition: "fullBleed" }
    chrome:
      showPrimaryHeader: true
      showUtilityHeader: true
      showBreadcrumbs: true
      showFooter: true
  - id: "tpl-collection-detail"
    name: "Collection Detail Page"
    regions:
      - { id: "header", disposition: "fullBleed" }
      - { id: "hero", disposition: "contained" }
      - { id: "main", disposition: "twoColumnAsymmetric" }
      - { id: "beforeFooter", disposition: "fullBleed" }
      - { id: "footer", disposition: "fullBleed" }
    chrome:
      showPrimaryHeader: true
      showUtilityHeader: true
      showBreadcrumbs: true
      showFooter: true

pages:
  - id: "page-home"
    kind: "static"
    title: "Home"
    slug: ""
    path: "/"
    isHome: true
    templateId: "tpl-standard-marketing"
    seo:
      title: "Industrial Decarbonization & Thermal Engineering"
      description: "Veridian Peak Advisory engineers capital-grade waste heat recovery, microgrids, and net-zero roadmaps for European manufacturers."
      canonicalStrategy: "self"
      structuredDataTypes: ["Organization", "WebSite"]
    sections:
      - id: "home-hero"
        componentType: "hero-banner"
        intent: "brandIntroduction"
        variant: "split-media-right"
        region: "hero"
        themeOverride: "inverse"
        props:
          overline: "CHARTERED INDUSTRIAL ENERGY CONSULTANCY"
          headline: "Cut Industrial Energy Intensity by 25–42% Within 18 Months"
          subheadline: "We turn waste heat, volatile grid tariffs, and regulatory carbon mandates into engineered balance-sheet returns."
          mediaAssetId: "asset-hero-turbine"
          primaryCta:
            label: "Book a Technical Discovery Assessment"
            targetPageId: "page-contact"
          secondaryCta:
            label: "Explore Verified Case Studies"
            targetPageId: "page-case-studies-index"
        emptyState: "renderStaticPropsOnly"

      - id: "home-impact-stats"
        componentType: "stats-band"
        intent: "trustBuilding"
        variant: "four-column-bordered"
        region: "main"
        props:
          items:
            - { value: "1.4M+ t", label: "Verified CO2e Abated" }
            - { value: "85+", label: "Industrial Plants Engineered" }
            - { value: "16 Mos", label: "Median Capital Payback" }
            - { value: "100%", label: "Vendor-Neutral EPC Specs" }
        emptyState: "renderStaticPropsOnly"

      - id: "home-featured-services"
        componentType: "collection-grid"
        intent: "navigationDiscovery"
        variant: "cards-3col"
        region: "main"
        props:
          overline: "CORE ENGINEERING PRACTICES"
          headline: "Decarbonization Engineered for Heavy Industry"
          columns: 3
        dataBindings:
          items:
            source: "contentType"
            contentTypeId: "service"
            mode: "collection"
            filter:
              field: "featured"
              operator: "eq"
              value: true
            sort:
              - { field: "displayOrder", direction: "asc" }
            limit: 6
            fieldMapping:
              title: "title"
              summary: "shortSummary"
              badgeText: "typicalPaybackMonths"
              ctaPageId: "page-service-detail"
        emptyState: "showFallbackMessage"

      - id: "home-featured-case-study"
        componentType: "collection-featured"
        intent: "socialProof"
        variant: "highlight-with-metrics"
        region: "main"
        themeOverride: "muted"
        props:
          overline: "PROVEN PLANT OUTCOMES"
          headline: "Measured Results on the Factory Floor"
        dataBindings:
          items:
            source: "contentType"
            contentTypeId: "case-study"
            mode: "collection"
            filter:
              field: "featured"
              operator: "eq"
              value: true
            limit: 2
            fieldMapping:
              title: "title"
              subtitle: "clientName"
              metrics: "impactMetrics"
              ctaPageId: "page-case-study-detail"
        emptyState: "hideSection"

      - id: "home-testimonials"
        componentType: "testimonial-showcase"
        intent: "socialProof"
        variant: "single-spotlight"
        region: "main"
        props:
          headline: "Trusted by Industrial Operations Leaders"
        dataBindings:
          items:
            source: "contentType"
            contentTypeId: "testimonial"
            mode: "collection"
            filter:
              field: "featured"
              operator: "eq"
              value: true
            limit: 3
            fieldMapping:
              quote: "quote"
              authorName: "authorName"
              authorRole: "authorRole"
              companyName: "companyName"
        emptyState: "hideSection"

      - id: "home-bottom-cta"
        componentType: "cta-banner"
        intent: "conversionAction"
        variant: "split-action"
        region: "beforeFooter"
        themeOverride: "inverse"
        props:
          headline: "Ready to Quantify Your Plant's Thermal & Grid Potential?"
          subheadline: "Speak directly with a Chartered Principal Engineer—no sales intermediaries."
          primaryCta:
            label: "Request a Site Scoping Call"
            targetPageId: "page-contact"
        emptyState: "renderStaticPropsOnly"

  - id: "page-services-index"
    kind: "collectionIndex"
    title: "Engineering Services"
    slug: "services"
    path: "/services"
    isHome: false
    contentTypeId: "service"
    templateId: "tpl-standard-marketing"
    seo:
      title: "Industrial Energy & Decarbonization Engineering Services"
      description: "Explore our turnkey engineering practices across waste-heat recovery, industrial microgrids, and EU/UK carbon compliance."
      canonicalStrategy: "self"
      structuredDataTypes: ["ItemList", "BreadcrumbList"]
    sections:
      - id: "services-header"
        componentType: "page-header"
        intent: "brandIntroduction"
        variant: "centered-minimal"
        region: "hero"
        props:
          overline: "OUR CAPABILITIES"
          headline: "Engineering Services Built for Continuous-Process Plants"
          subheadline: "Every engagement combines thermodynamic rigour with bankable financial modelling."
        emptyState: "renderStaticPropsOnly"
      - id: "services-all-grid"
        componentType: "collection-grid"
        intent: "navigationDiscovery"
        variant: "cards-3col"
        region: "main"
        props:
          enableTaxonomyFilter: true
          filterTaxonomyId: "practice-area"
        dataBindings:
          items:
            source: "contentType"
            contentTypeId: "service"
            mode: "collection"
            sort:
              - { field: "displayOrder", direction: "asc" }
            limit: 12
            fieldMapping:
              title: "title"
              summary: "shortSummary"
              badgeText: "typicalPaybackMonths"
              ctaPageId: "page-service-detail"
        emptyState: "showFallbackMessage"

  - id: "page-service-detail"
    kind: "collectionDetail"
    title: "{item.title}"
    slug: "{slug}"
    path: "/services/{slug}"
    routePattern: "/services/{slug}"
    parentId: "page-services-index"
    isHome: false
    contentTypeId: "service"
    templateId: "tpl-collection-detail"
    seo:
      title: "{item.title} — Industrial Engineering"
      description: "{item.shortSummary}"
      canonicalStrategy: "self"
      structuredDataTypes: ["Service", "BreadcrumbList"]
    sections:
      - id: "service-detail-main"
        componentType: "collection-detail-view"
        intent: "educationalContent"
        variant: "structured-specification"
        region: "main"
        dataBindings:
          item:
            source: "currentPageItem"
            contentTypeId: "service"
            mode: "single"
            fieldMapping:
              title: "title"
              summary: "shortSummary"
              body: "body"
              deliverables: "deliverables"
              leadPartner: "leadPartner"
              relatedCaseStudies: "caseStudies"
        emptyState: "showFallbackMessage"

  - id: "page-case-studies-index"
    kind: "collectionIndex"
    title: "Case Studies"
    slug: "case-studies"
    path: "/case-studies"
    isHome: false
    contentTypeId: "case-study"
    templateId: "tpl-standard-marketing"
    seo:
      title: "Verified Industrial Decarbonization Case Studies"
      description: "Read audited engineering outcomes across European steel, chemical, and food processing facilities."
      canonicalStrategy: "self"
      structuredDataTypes: ["ItemList", "BreadcrumbList"]
    sections:
      - id: "cs-index-header"
        componentType: "page-header"
        intent: "socialProof"
        variant: "centered-minimal"
        region: "hero"
        props:
          overline: "VERIFIED CLIENT RESULTS"
          headline: "Audited Energy & Carbon Reductions"
        emptyState: "renderStaticPropsOnly"
      - id: "cs-index-grid"
        componentType: "collection-grid"
        intent: "socialProof"
        variant: "cards-2col-detailed"
        region: "main"
        props:
          enableTaxonomyFilter: true
          filterTaxonomyId: "industry-sector"
        dataBindings:
          items:
            source: "contentType"
            contentTypeId: "case-study"
            mode: "collection"
            sort:
              - { field: "publishedDate", direction: "desc" }
            limit: 10
            fieldMapping:
              title: "title"
              subtitle: "clientName"
              metrics: "impactMetrics"
              ctaPageId: "page-case-study-detail"
        emptyState: "showFallbackMessage"

  - id: "page-case-study-detail"
    kind: "collectionDetail"
    title: "{item.title}"
    slug: "{slug}"
    path: "/case-studies/{slug}"
    routePattern: "/case-studies/{slug}"
    parentId: "page-case-studies-index"
    isHome: false
    contentTypeId: "case-study"
    templateId: "tpl-collection-detail"
    seo:
      title: "{item.title} | Case Study"
      description: "How Veridian Peak delivered verified energy savings for {item.clientName}."
      canonicalStrategy: "self"
      structuredDataTypes: ["Article", "BreadcrumbList"]
    sections:
      - id: "cs-detail-view"
        componentType: "collection-detail-view"
        intent: "socialProof"
        variant: "case-study-narrative"
        region: "main"
        dataBindings:
          item:
            source: "currentPageItem"
            contentTypeId: "case-study"
            mode: "single"
            fieldMapping:
              title: "title"
              clientName: "clientName"
              challenge: "challenge"
              solution: "solution"
              impactMetrics: "impactMetrics"
              relatedServices: "relatedServices"
              testimonial: "clientTestimonial"
        emptyState: "showFallbackMessage"

  - id: "page-about"
    kind: "static"
    title: "About & Leadership"
    slug: "about"
    path: "/about"
    isHome: false
    templateId: "tpl-standard-marketing"
    seo:
      title: "About Our Chartered Engineering Practice & Partners"
      description: "Meet the principal thermodynamic and grid engineers leading Veridian Peak Advisory across London and Munich."
      canonicalStrategy: "self"
      structuredDataTypes: ["AboutPage", "BreadcrumbList"]
    sections:
      - id: "about-header"
        componentType: "page-header"
        intent: "brandIntroduction"
        variant: "centered-minimal"
        region: "hero"
        props:
          overline: "ABOUT VERIDIAN PEAK"
          headline: "Built by Principal Plant Engineers, Not Generalist Consultants"
        emptyState: "renderStaticPropsOnly"
      - id: "about-team-grid"
        componentType: "collection-grid"
        intent: "trustBuilding"
        variant: "team-profiles-3col"
        region: "main"
        props:
          headline: "Leadership & Principal Partners"
        dataBindings:
          items:
            source: "contentType"
            contentTypeId: "team-member"
            mode: "collection"
            sort:
              - { field: "seniorityOrder", direction: "asc" }
            limit: 12
            fieldMapping:
              title: "fullName"
              subtitle: "roleTitle"
              badgeText: "credentials"
              summary: "bio"
        emptyState: "showFallbackMessage"
      - id: "about-locations"
        componentType: "location-directory"
        intent: "trustBuilding"
        variant: "cards-2col"
        region: "main"
        props:
          headline: "Regional Engineering Hubs"
        dataBindings:
          items:
            source: "contentType"
            contentTypeId: "location"
            mode: "collection"
            fieldMapping:
              city: "city"
              country: "country"
              address: "address"
              phone: "phone"
              email: "email"
        emptyState: "showFallbackMessage"

  - id: "page-contact"
    kind: "static"
    title: "Schedule a Discovery Assessment"
    slug: "contact"
    path: "/contact"
    isHome: false
    templateId: "tpl-standard-marketing"
    seo:
      title: "Book a Technical Discovery Assessment"
      description: "Contact Veridian Peak Advisory in London or Munich to scope your facility's decarbonization and heat-recovery potential."
      canonicalStrategy: "self"
      structuredDataTypes: ["ContactPage", "BreadcrumbList"]
    sections:
      - id: "contact-form-section"
        componentType: "form-section"
        intent: "leadCapture"
        variant: "split-context-and-form"
        region: "main"
        props:
          overline: "DIRECT PRINCIPAL CONSULTATION"
          headline: "Request a Facility Scoping Assessment"
          supportingCopy: "Provide your facility profile and primary thermal or electrical objectives. A Chartered Partner will respond within one business day."
        dataBindings:
          form:
            source: "form"
            formId: "form-discovery-request"
        emptyState: "renderStaticPropsOnly"

  - id: "page-privacy"
    kind: "static"
    title: "Privacy Policy"
    slug: "privacy-policy"
    path: "/privacy-policy"
    isHome: false
    templateId: "tpl-standard-marketing"
    seo:
      title: "Privacy & Data Protection Policy"
      description: "How Veridian Peak Advisory Ltd processes business contact and enquiry data under UK and EU GDPR."
      canonicalStrategy: "self"
      structuredDataTypes: ["WebPage"]
    sections:
      - id: "privacy-body"
        componentType: "rich-text-block"
        intent: "educationalContent"
        variant: "narrow-prose"
        region: "main"
        props:
          headline: "Privacy & GDPR Data Protection Notice"
          content: "Veridian Peak Advisory Ltd processes corporate enquiry data solely for scoping engineering engagements."
        emptyState: "renderStaticPropsOnly"

navigation:
  - id: "nav-primary-header"
    name: "Primary Header Navigation"
    placement: "primaryHeader"
    items:
      - { id: "nav-item-services", label: "Services", targetType: "page", pageId: "page-services-index" }
      - { id: "nav-item-cases", label: "Case Studies", targetType: "page", pageId: "page-case-studies-index" }
      - { id: "nav-item-about", label: "About & Team", targetType: "page", pageId: "page-about" }
      - { id: "nav-item-contact-cta", label: "Book Assessment", targetType: "page", pageId: "page-contact", emphasis: "primaryButton" }

  - id: "nav-footer"
    name: "Footer Navigation"
    placement: "footerColumns"
    items:
      - id: "nav-footer-col-practice"
        label: "Practice"
        targetType: "group"
        children:
          - { id: "nav-f-services", label: "Engineering Services", targetType: "page", pageId: "page-services-index" }
          - { id: "nav-f-cases", label: "Verified Case Studies", targetType: "page", pageId: "page-case-studies-index" }
          - { id: "nav-f-about", label: "Leadership & Offices", targetType: "page", pageId: "page-about" }
      - id: "nav-footer-col-legal"
        label: "Governance"
        targetType: "group"
        children:
          - { id: "nav-f-privacy", label: "Privacy Policy", targetType: "page", pageId: "page-privacy" }
          - { id: "nav-f-contact", label: "Contact Enquiries", targetType: "page", pageId: "page-contact" }

forms:
  - id: "form-discovery-request"
    name: "Technical Discovery Assessment Request"
    intent: "leadCapture"
    fields:
      - { id: "fullName", label: "Your Full Name", type: "shortText", required: true, validation: { minLength: 2, maxLength: 100 } }
      - { id: "workEmail", label: "Corporate Email", type: "email", required: true }
      - { id: "companyName", label: "Organization / Plant Operator", type: "shortText", required: true }
      - id: "primaryObjective"
        label: "Primary Engineering Objective"
        type: "enum"
        required: true
        options:
          - { value: "waste-heat", label: "Waste Heat Recovery & Steam Optimization" }
          - { value: "microgrid", label: "Industrial Microgrid & Storage" }
          - { value: "roadmap", label: "Multi-Site Decarbonization Roadmap" }
      - { id: "facilityNotes", label: "Facility Context & Annual Energy Spend (Optional)", type: "longText", required: false, validation: { maxLength: 1000 } }
    consent:
      required: true
      label: "I agree to Veridian Peak Advisory processing my details in accordance with the Privacy Policy."
      privacyPageId: "page-privacy"
    submissionPolicy:
      submitButtonLabel: "Request Principal Scoping Call"
      successMessage: "Thank you. Your scoping request has been routed to our Principal Engineering desk."
      spamProtectionLevel: "strict"

deploymentProfiles:
  - id: "profile-default-production"
    name: "Production Edge-Cached Hybrid Delivery"
    renderingMode: "staticWithIncrementalRebuild"
    requiredCapabilities:
      - "staticPreRendering"
      - "webhookTriggeredRebuild"
      - "formSubmissionHandler"
      - "httpSecurityHeaders"
    redirects:
      - { sourcePath: "/capabilities", destinationPath: "/services", permanent: true }
    securityPosture:
      enforceHttps: true
      contentSecurityPolicyMode: "strict"

extensions:
  x-sitespec-studio:
    blueprintThemePreview: "industrial-forest"
```

---

## 13. Non-Goals

In strict compliance with the SiteSpec Constitution (`Section 11`), SiteSpec v1 explicitly excludes:

1. **Frontend Framework File Structures**: No `.astro`, `.tsx`, `.vue`, or bundler directory layouts.
2. **CMS Database or Plugin Internals**: No WordPress post table mappings, PHP hooks, or ACF field group JSON exports.
3. **Data Query Language Artifacts**: No WPGraphQL query strings, GraphQL fragments, SQL statements, or REST endpoint implementations.
4. **Cloud & CI/CD Deployment Scripts**: No Cloudflare Workers code, `wrangler.toml`, Dockerfiles, or GitHub Actions pipelines.
5. **AI Prompting or Orchestration Workflows**: No LLM system prompts, model temperature settings, or agent orchestration graphs.

---

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001 (Stack-Independent Comprehension)**: 100% of entities, fields, and component definitions in a valid SiteSpec v1 document use domain-level vocabulary with zero occurrences of framework-specific or CMS-specific identifiers (verified automatically by `VAL-SYN-005`).
- **SC-002 ( Stakeholder Blueprint Readability)**: A business stakeholder or architect unfamiliar with the target frontend or CMS stack can review a SiteSpec v1 document and accurately identify the business value proposition, navigation tree, page inventory, content types, and conversion flows in under 10 minutes.
- **SC-003 (Multi-Adapter Sufficiency)**: 100% of the structural, content, styling, routing, and relational contracts required to generate at least two distinct frontend implementations and two distinct CMS implementations are present within a single valid SiteSpec v1 document without requiring out-of-band domain schema files.
- **SC-004 (Deterministic Validation Coverage)**: 100% of broken cross-references (`pageId`, `contentTypeId`, `taxonomyId`, `templateId`, `formId`, `assetId`), duplicate identifiers, cyclic hierarchies, and WCAG contrast violations are caught deterministically by the Three-Stage Validation Pipeline (`VAL-SYN`, `VAL-REF`, `VAL-CON`) before generation begins.
- **SC-005 (Zero-Loss Regeneration & Version Control Suitability)**: Canonical serialization of any SiteSpec v1 document produces a deterministic `metadata.contentHash`, clean line-based diffs in version control, and supports 100% reproducible website regeneration from the specification snapshot alone.

---

## Assumptions

- **Serialization Format**: SiteSpec v1 documents may be authored and stored in either UTF-8 YAML (`.sitespec.yaml`, preferred for human readability and git diffs) or canonical JSON (`.sitespec.json`, preferred for wire transport and cryptographic hashing), as both map 1:1 to the same underlying data model.
- **Rich Text Representation**: Fields of type `richText` (in `seedEntries` and component `props`) are serialized as restricted CommonMark Markdown strings (supporting semantic headings, paragraphs, lists, links, and emphasis, with raw HTML tags and CMS shortcodes strictly prohibited by `VAL-SYN-005`); generators parse and normalize this Markdown into the target CMS's native structured block/rich-text format.
- **Asset Storage Separation**: Binary media files (PNG, JPG, SVG, PDF) are stored in external object storage or repository asset folders and referenced in SiteSpec v1 via logical descriptors (`assets[]`) containing stable IDs, logical paths, dimensions, and mandatory accessibility `altText`.
- **Single-Site Scope per Document**: Each SiteSpec v1 document represents one cohesive website property (`site`). Multi-brand conglomerates with separate websites maintain one SiteSpec document per website, optionally sharing design token presets at the authoring layer.

