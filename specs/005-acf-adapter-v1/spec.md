# Feature Specification: ACF Adapter v1

**Feature Branch**: `acf-adapter-v1`

**Created**: 2026-10-29

**Status**: Draft

**Input**: User description: "Create a specification for ACF Adapter v1. The project follows a specification-first architecture where SiteSpec is the canonical source of truth and ACF is an implementation adapter. Transform SiteSpec entity definitions into deterministic ACF Field Groups and field configurations for structured content editing without manual ACF setup. Scope includes Text, Textarea, Rich Text, Number, Boolean, Select, Image, Gallery, File, Date, URL, Email, Relationship, Repeater, Group. Excludes Flexible Content, Clone Fields, Custom ACF field types, WPGraphQL integration, content migration, and content seeding."

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Deterministic Field Group & Basic Field Generation (Priority: P1)

As a content architect or platform engineer, I want the ACF Adapter to transform SiteSpec entity field definitions into deterministic, valid Advanced Custom Fields (ACF) Field Groups and field configurations, so that editors can manage structured content without anyone manually configuring field groups in the WordPress admin panel.

**Why this priority**: Core scalar fields (Text, Textarea, Rich Text, Number, Boolean, Select, Date, URL, Email, File, Image, Gallery) represent the primary content model of any CMS. Without deterministic field group generation, content editors cannot enter structured data.

**Independent Test**: Can be tested by providing a SiteSpec with an entity containing basic scalar and media fields, running the adapter, and verifying that it produces syntactically valid ACF field group definitions (such as standard PHP `acf_add_local_field_group` code or ACF JSON) where field keys, names, types, labels, and default attributes are fully populated and deterministic.

**Acceptance Scenarios**:

1. **Given** a validated SiteSpec entity declaring scalar fields (`text`, `textarea`, `richText`, `number`, `boolean`, `select`, `date`, `url`, `email`), **When** the ACF Adapter executes, **Then** it generates an ACF Field Group associated with the entity's post type, containing correctly mapped ACF field types (`text`, `textarea`, `wysiwyg`, `number`, `true_false`, `select`, `date_picker`, `url`, `email`).
2. **Given** a validated SiteSpec entity declaring media fields (`image`, `gallery`, `file`), **When** the adapter executes, **Then** it produces ACF fields mapped to `image`, `gallery`, and `file` with appropriate return format defaults.
3. **Given** identical SiteSpec input, **When** the adapter executes across separate runs or environments, **Then** the resulting ACF field group keys, field keys, and field settings are byte-for-byte identical.

---

### User Story 2 - Validation Rules & Constraint Mapping (Priority: P2)

As a content architect, I want SiteSpec validation constraints (required status, minimum/maximum lengths, numeric ranges, item count boundaries, allowed choices) to map directly to ACF field validation settings, so that editors are guided by the CMS UI to enter data conforming to the SiteSpec schema.

**Why this priority**: Content integrity requires that constraints declared in SiteSpec are strictly reflected in editor input interfaces, preventing incomplete or invalid content from being saved.

**Independent Test**: Can be tested by supplying field definitions with constraints (`required: true`, `minLength`, `maxLength`, `min`, `max`, `options`), running the adapter, and inspecting the generated ACF field configuration to confirm that ACF properties (`required`, `min`, `max`, `choices`) match the specified rules.

**Acceptance Scenarios**:

1. **Given** a SiteSpec field with `required: true`, **When** compiled to ACF, **Then** the ACF field has `required: 1`.
2. **Given** a text or number field with min/max length or value bounds, **When** compiled, **Then** corresponding ACF character limits or min/max values are set.
3. **Given** a select field with an enumerated list of allowed values, **When** compiled, **Then** the ACF select field contains matching key-value choices formatted for ACF.

---

### User Story 3 - Compound Structures: Groups & Repeaters (Priority: P3)

As a content architect, I want compound SiteSpec field structures (groups and repeatable lists of sub-fields) to transform into ACF `group` and `repeater` fields, so that editors can manage multi-part objects and repeating sets of items cleanly.

**Why this priority**: Real-world content entities frequently require structured sub-components (such as address groups, author credentials, or repeating schedule items) that cannot be flattened into single scalar fields.

**Independent Test**: Can be tested by defining an entity with nested `group` structures and `repeater` lists containing scalar sub-fields, running the adapter, and confirming that ACF produces valid nested `sub_fields` trees with unique, deterministic keys for each child field.

**Acceptance Scenarios**:

1. **Given** a SiteSpec compound field of type `group` with child sub-fields, **When** the adapter executes, **Then** it generates an ACF field of type `group` containing child `sub_fields` preserving labels and validations.
2. **Given** a SiteSpec list field of type `repeater` with min/max item constraints and sub-fields, **When** compiled, **Then** it produces an ACF field of type `repeater` with corresponding `min`, `max`, and `sub_fields`.
3. **Given** sub-fields inside compound structures, **When** generated, **Then** child field keys are namespaced deterministically to avoid collisions with root-level fields.

---

### User Story 4 - Entity Relationship Fields (Priority: P4)

As a content architect, I want SiteSpec cross-entity references (one-to-one, one-to-many, many-to-many) to compile into ACF `relationship` or `post_object` fields, so that content editors can link related entries (e.g. Services to Testimonials, or Team Members to Services) within the WordPress editing experience.

**Why this priority**: Inter-entity relationships form the connected graph of modern content sites. Providing intuitive relationship selection in the CMS empowers editors while adhering to SiteSpec relational contracts.

**Independent Test**: Can be tested by defining two entities in SiteSpec with an entity reference field targeting another post type, running the adapter, and confirming that the emitted ACF field specifies the target post type in its `post_type` filter array, with cardinality rules (`max: 1` for one-to-one or one-to-many single selection, unbounded for multi-select).

**Acceptance Scenarios**:

1. **Given** a SiteSpec single entity reference (e.g., Team Member -> Service), **When** compiled, **Then** the adapter generates an ACF `post_object` or `relationship` field restricted to the target post type with single selection allowed.
2. **Given** a SiteSpec multi-entity reference (e.g., Service -> Testimonials), **When** compiled, **Then** the adapter generates an ACF `relationship` field configured for multiple selections restricted to the target post type.
3. **Given** relationship field definitions, **When** compiled, **Then** the configuration remains purely an ACF CMS implementation detail without leaking WPGraphQL or frontend query dependencies.

---

### User Story 5 - Deterministic Naming, Editor Usability & Drift-Free Regeneration (Priority: P5)

As a platform maintainer, I want field group keys, field keys, and machine names to be deterministically generated using consistent prefixing and collision-avoidance rules, accompanied by user-friendly editor labels and instructions, so that regenerating field groups after SiteSpec updates never breaks existing field data or confuses editors.

**Why this priority**: Enforces core constitutional doctrines: "The Specification Is The Product" and "ACF is an implementation adapter." Deterministic keys ensure that regenerating code does not create orphan fields or change meta keys stored in the database.

**Independent Test**: Can be tested by modifying field labels or descriptions in SiteSpec without changing field identifiers, regenerating the ACF output, and verifying that machine names and field keys remain unchanged while UI labels and instructions update seamlessly.

**Acceptance Scenarios**:

1. **Given** a SiteSpec field with identifier `hero_title`, **When** generated, **Then** the ACF field name is `hero_title` and the ACF field key follows a deterministic hashing/prefix pattern (e.g. `field_<entity>_<fieldname>`).
2. **Given** SiteSpec descriptions on fields, **When** compiled, **Then** they populate the ACF `instructions` property to assist non-technical content editors.
3. **Given** additions, updates, or removals of fields in SiteSpec, **When** re-running the adapter, **Then** the generated definitions cleanly reflect the new specification state without leaving residual or unmanaged fields in the generated bundle.

---

### Edge Cases

- **Reserved Name Collision**: What happens when a SiteSpec field name clashes with WordPress or ACF reserved names (e.g. `post_title`, `post_content`, `ID`, `status`)?
  - The adapter MUST sanitize or prefix the field machine name while preserving the intended display label and logging a deterministic mapping.
- **Deep Nesting in Compound Fields**: What happens when a user defines nested repeaters (repeater within repeater) or deeply nested groups?
  - Version 1 MUST restrict compound structures to a maximum nesting depth of 2 levels (e.g. Group containing Repeater, or Repeater containing Group/scalar fields; Repeater inside Repeater is disallowed in v1) and emit a descriptive validation error if exceeded.
- **Missing Entity Placement Target**: What happens when an entity in SiteSpec does not map to a registered WordPress post type?
  - The adapter MUST validate entity targets against the WordPress Adapter entity registry and report an error if the location rule target does not exist.
- **Empty Choices for Select Fields**: What happens if an enumerated select field provides no options in SiteSpec?
  - The adapter MUST fail validation with an actionable error message during the compile phase before code emission.

---

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: System MUST accept validated SiteSpec entity schemas as input and produce deterministic ACF Field Group representations.
- **FR-002**: System MUST support mapping 15 foundational SiteSpec field types to ACF native types:
  - `text` → `text`
  - `textarea` → `textarea`
  - `richText` → `wysiwyg`
  - `number` → `number`
  - `boolean` → `true_false`
  - `select` → `select`
  - `image` → `image`
  - `gallery` → `gallery`
  - `file` → `file`
  - `date` → `date_picker`
  - `url` → `url`
  - `email` → `email`
  - `relationship` → `relationship` (or `post_object` for single reference)
  - `repeater` → `repeater`
  - `group` → `group`
- **FR-003**: System MUST generate stable, deterministic ACF field group keys (`group_<entity_slug>`) and field keys (`field_<entity_slug>_<field_slug>`) that do not vary across runs or platforms.
- **FR-004**: System MUST assign field groups to their corresponding WordPress post types using ACF location rules (`post_type == <entity_slug>`).
- **FR-005**: System MUST map SiteSpec validation constraints (`required`, min/max characters, min/max values, min/max rows, allowed options) into ACF field constraints.
- **FR-006**: System MUST map entity relationships with post-type filtering and cardinality constraints (single vs multi-select).
- **FR-007**: System MUST support compound structures with up to 2 levels of nesting (Group and Repeater containing scalar sub-fields), preventing invalid deep recursion.
- **FR-008**: System MUST transform field descriptions and titles into user-friendly editor `instructions` and `label` values.
- **FR-009**: System MUST support emitting output as programmatic PHP code (`acf_add_local_field_group`) and/or ACF JSON definitions with anti-tampering provenance headers.
- **FR-010**: System MUST reject features outside v1 scope (Flexible Content, Clone fields, custom ACF field types, WPGraphQL exposure) with clear warnings or errors.
- **FR-011**: System MUST be encapsulated within `packages/acf-adapter`, providing a clean TypeScript API and CLI interface compatible with the existing SiteSpec toolchain.

### Key Entities *(include if feature involves data)*

- **SiteSpec Entity**: The authoritative content specification declaring fields, data types, constraints, and relationships for a content type.
- **ACF Field Group**: An ACF container object representing a collection of fields rendered on an entity's WordPress edit screen, defined by title, key, location rules, and fields list.
- **ACF Field**: An individual structured input control containing a deterministic key, machine name, UI label, ACF field type, instructions, default value, and validation rules.
- **ACF Sub-Field**: A nested ACF field residing within a `group` or `repeater` parent, namespaced to ensure unique key resolution.
- **Location Rule**: Rule associating an ACF Field Group with specific WordPress contexts (e.g. post type matches entity slug).

---

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: 100% of the 15 supported SiteSpec field types compile into valid, working ACF field configurations without manual developer intervention.
- **SC-002**: 100% deterministic compilation: executing the adapter multiple times against the same SiteSpec produces identical output (zero diff across subsequent runs).
- **SC-003**: 100% of defined validation rules (required, min/max boundaries, choices) in SiteSpec are correctly mapped to their corresponding ACF parameters.
- **SC-004**: Regeneration complete in under 500ms for typical site schemas (up to 20 entities with 10 fields each).
- **SC-005**: Zero leakage of WPGraphQL schema, frontend query dependencies, or CMS-authored state into the SiteSpec canonical model.

---

## Assumptions

- SiteSpec entity schemas provided to the adapter have already passed validation by `@sitespec/validator`.
- The target WordPress environment has Advanced Custom Fields Pro (or ACF Core where features permit) installed and activated.
- Custom Post Types referenced in ACF location rules are registered via `packages/wordpress-adapter` or WordPress core.
- WPGraphQL exposure and frontend integration will be designed in a separate future package and do not influence v1 field definitions.
- ACF field keys and names follow standard ACF conventions (`group_*`, `field_*`, snake_case machine names).
- PHP 8.1+ and ACF 6+ are the baseline runtime targets for emitted WordPress code.

