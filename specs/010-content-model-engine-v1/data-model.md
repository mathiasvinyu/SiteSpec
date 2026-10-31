# Data Model: Content Model Blueprint

## Core Model Overview

`ContentModelBlueprint` is the canonical, technology-independent specification of all content types, attributes, associations, taxonomies, global settings, and reusable content structures required for a website.

```mermaid
erDiagram
    ContentModelBlueprint ||--|{ ContentEntity : contains
    ContentModelBlueprint ||--|{ ContentRelationship : defines
    ContentModelBlueprint ||--|{ ContentTaxonomy : classifies
    ContentModelBlueprint ||--|| GlobalSettingsDefinition : configures
    ContentModelBlueprint ||--|{ ReusableContentBlock : specifies
    ContentEntity ||--|{ ContentField : has
    ContentRelationship }o--|| ContentEntity : "source_entity"
    ContentRelationship }o--|| ContentEntity : "target_entity"
    ContentTaxonomy }o--|{ ContentEntity : "associated_entities"
```

---

## 1. ContentModelBlueprint (Root)

The root document capturing the complete content architecture.

| Field | Type | Required | Description |
|---|---|---|---|
| `blueprint_version` | `string` | Yes | Semantic version of the blueprint specification (e.g. `"1.0.0"`) |
| `metadata` | `BlueprintMetadata` | Yes | Source references, generation timestamp, engine version, hash |
| `status` | `BlueprintStatus` | Yes | Lifecycle status: `"draft"` \| `"in_review"` \| `"changes_requested"` \| `"approved"` |
| `entities` | `ContentEntity[]` | Yes | Array of domain content entities |
| `relationships` | `ContentRelationship[]` | Yes | Array of relational links between entities |
| `taxonomies` | `ContentTaxonomy[]` | Yes | Array of classification taxonomies |
| `global_settings` | `GlobalSettingsDefinition` | Yes | Sitewide shared settings and default metadata |
| `reusable_content` | `ReusableContentBlock[]` | Yes | Reusable section blocks and cross-page content definitions |
| `review_history` | `ReviewRecord[]` | Yes | Audit log of reviews, edits, and state transitions |

### BlueprintMetadata

| Field | Type | Required | Description |
|---|---|---|---|
| `site_id` | `string` | Yes | Unique identifier of the website/project |
| `business_profile_id` | `string` | Yes | ID and version of the source Business Profile |
| `architecture_blueprint_id` | `string` | Yes | ID and version of the source Architecture Blueprint |
| `created_at` | `string` (ISO 8601) | Yes | Generation timestamp |
| `updated_at` | `string` (ISO 8601) | Yes | Last modified timestamp |
| `engine_version` | `string` | Yes | Content Model Engine version (e.g. `"1.0.0"`) |
| `spec_hash` | `string` | Optional | SHA-256 hash computed upon formal approval |

---

## 2. ContentEntity

An abstract domain content model representing a dynamic content collection or structured type.

| Field | Type | Required | Description |
|---|---|---|---|
| `name` | `string` | Yes | Canonical programmatic identifier (e.g. `"service"`, `"team_member"`, `"case_study"`) |
| `display_name` | `string` | Yes | Human-readable singular label (e.g. `"Service"`, `"Team Member"`) |
| `plural_name` | `string` | Yes | Human-readable plural label (e.g. `"Services"`, `"Team Members"`) |
| `description` | `string` | Yes | Domain purpose and usage guidelines |
| `is_reusable` | `boolean` | Yes | Whether records of this entity are embedded/reused across multiple pages |
| `primary_field` | `string` | Yes | Key of the primary title/identifier field (e.g. `"title"`, `"name"`) |
| `fields` | `ContentField[]` | Yes | Ordered array of attribute field definitions |
| `derived_from` | `EntityProvenance` | Yes | Source trace: `"architecture_page"` \| `"architecture_section"` \| `"business_profile"` \| `"manual"` |

---

## 3. ContentField

A typed data attribute within a `ContentEntity` or `GlobalSettingsDefinition`.

| Field | Type | Required | Description |
|---|---|---|---|
| `key` | `string` | Yes | Unique field identifier within the entity (`snake_case`) |
| `label` | `string` | Yes | Human-readable label (e.g. `"Featured Image"`, `"Hourly Rate"`) |
| `field_type` | `CanonicalFieldType` | Yes | Abstract data type (see below) |
| `description` | `string` | Optional | Editorial guidance or help text |
| `is_required` | `boolean` | Yes | Whether the field is mandatory |
| `is_unique` | `boolean` | Optional | Uniqueness constraint |
| `default_value` | `any` | Optional | Default fallback value |
| `validation` | `FieldValidationRules` | Optional | Min/max bounds, regex patterns, allowed mime types |
| `options` | `SelectOption[]` | Optional | Allowed choices if `field_type` is `"select"` or `"multiselect"` |
| `nested_fields` | `ContentField[]` | Optional | Sub-fields if `field_type` is `"object"` or `"array"` |

### CanonicalFieldType Enum
- `string`: Single-line text
- `text`: Multi-line plain text
- `rich_text`: Structured rich text / prose blocks
- `number`: Numeric value (integer or float)
- `boolean`: True/false flag
- `date`: Calendar date (YYYY-MM-DD)
- `datetime`: Timestamp with timezone
- `email`: Formatted email address
- `url`: Valid Web URL
- `phone`: Telephone number string
- `media`: Image, document, or audio asset reference
- `select`: Single-choice enumeration
- `multiselect`: Multi-choice enumeration
- `reference`: Direct link to another `ContentEntity`
- `taxonomy_reference`: Link to a `ContentTaxonomy`
- `object`: Structured composite object with child fields
- `array`: Ordered list of primitives or objects

---

## 4. ContentRelationship

An explicit relational association between two content entities.

| Field | Type | Required | Description |
|---|---|---|---|
| `relationship_id` | `string` | Yes | Unique identifier (e.g. `"rel_service_testimonials"`) |
| `name` | `string` | Yes | Descriptive label (e.g. `"Service Testimonials"`) |
| `source_entity` | `string` | Yes | Entity initiating the relationship (e.g. `"service"`) |
| `source_field` | `string` | Yes | Field key on the source entity (e.g. `"testimonials"`) |
| `target_entity` | `string` | Yes | Target entity being referenced (e.g. `"testimonial"`) |
| `inverse_field` | `string` | Optional | Field key for reverse lookup on target (e.g. `"related_services"`) |
| `cardinality` | `CardinalityType` | Yes | `"one_to_one"` (`1:1`), `"one_to_many"` (`1:N`), `"many_to_many"` (`N:M`) |
| `is_bidirectional` | `boolean` | Yes | Whether the inverse relation is navigable |
| `on_delete` | `DeleteBehavior` | Yes | `"restrict"` \| `"cascade"` \| `"set_null"` |

---

## 5. ContentTaxonomy

A classification taxonomy for organizing and filtering entity instances.

| Field | Type | Required | Description |
|---|---|---|---|
| `name` | `string` | Yes | Taxonomy identifier (e.g. `"service_category"`, `"industry_tag"`) |
| `display_name` | `string` | Yes | Human-readable label (e.g. `"Service Categories"`) |
| `plural_name` | `string` | Yes | Human-readable plural label |
| `taxonomy_type` | `TaxonomyType` | Yes | `"hierarchical"` (categories) \| `"flat"` (tags) |
| `associated_entities`| `string[]` | Yes | Entity names linked to this taxonomy (e.g. `["service", "case_study"]`) |
| `predefined_terms` | `TaxonomyTerm[]` | Yes | Initial seed terms from business profile or industry heuristics |
| `allow_user_terms` | `boolean` | Yes | Whether editors can create terms dynamically |

---

## 6. GlobalSettingsDefinition

Sitewide singleton properties and default fallback configurations.

| Field | Type | Required | Description |
|---|---|---|---|
| `company_profile` | `CompanyProfileSettings`| Yes | Legal name, DBA, registration number, founded year, tagline |
| `contact_channels` | `ContactChannelSettings`| Yes | Primary phones, emails, office physical addresses, emergency contacts |
| `social_profiles` | `SocialProfileSettings[]`| Yes | Network (LinkedIn, X, Facebook, YouTube, etc.) and profile URLs |
| `operating_locations` | `LocationSettings[]` | Yes | Office/branch headquarters, operating hours, timezone |
| `seo_defaults` | `SeoDefaultSettings` | Yes | Default title template, fallback meta description, default social share card |

---

## 7. ReusableContentBlock

Specification of a reusable modular block used across multiple architectural pages.

| Field | Type | Required | Description |
|---|---|---|---|
| `block_id` | `string` | Yes | Programmatic identifier (e.g. `"global_faq_block"`, `"client_logo_cloud"`) |
| `display_name` | `string` | Yes | Label (e.g. `"Global FAQ Accordion"`) |
| `description` | `string` | Yes | Functional intent and usage rules |
| `bound_entity` | `string` | Optional | Name of the backing `ContentEntity` if data-driven (e.g. `"faq"`) |
| `static_fields` | `ContentField[]` | Optional | Local fields if non-entity-driven (e.g. headline, CTA text) |
| `used_on_pages` | `string[]` | Yes | Array of page routes/slugs in ArchitectureBlueprint referencing this block |

---

## 8. Review and Audit Lifecycle

State transitions:

```mermaid
stateDiagram-v2
    [*] --> Draft : Generation from Profile + Architecture
    Draft --> InReview : Submit for Review
    InReview --> ChangesRequested : Reviewer Feedback
    ChangesRequested --> Draft : Re-edit / Regeneration
    InReview --> Approved : Human Sign-Off (Cryptographic Spec Hash)
    Approved --> [*]
```

### ReviewRecord

| Field | Type | Required | Description |
|---|---|---|---|
| `record_id` | `string` | Yes | Unique record identifier |
| `timestamp` | `string` (ISO 8601) | Yes | Action timestamp |
| `actor` | `string` | Yes | User or system agent identifier |
| `action` | `ReviewAction` | Yes | `"created"` \| `"edited"` \| `"status_changed"` \| `"approved"` |
| `from_status` | `BlueprintStatus` | Optional | Previous status |
| `to_status` | `BlueprintStatus` | Optional | New status |
| `comments` | `string` | Optional | Reviewer rationale or change log |

