# Phase 0 Research: ACF Adapter v1

## Architectural Decisions & Research Findings

### Decision 1: Two-Stage Architecture via Canonical Intermediate Content Model (`ACF-IR`)
- **Decision**: Compile `SiteSpec` entity schemas first into an intermediate canonical model (`ContentModel` / `ACF-IR`), then pass that model to an ACF renderer.
- **Rationale**:
  - Decouples SiteSpec from ACF-specific quirks (e.g. `acf_add_local_field_group`, ACF JSON format conventions, key generation prefixes `group_` / `field_`).
  - Preserves future compatibility with other field engines or CMS adapters (e.g., SCF / Secure Custom Fields, MetaBox, Carbon Fields, Strapi, Sanity).
  - Isolates validation mapping and relational cardinality normalization from the rendering syntax.
- **Alternatives Considered**:
  - *Direct SiteSpec to ACF JSON mapping*: Faster initially, but tightly couples ACF field structures with SiteSpec schemas, violating Constitution Principle XI (Separation Of Concerns) and Principle VIII (Replaceable Adapters).

### Decision 2: Output Format Strategy - ACF JSON as Primary, with PHP Array Support
- **Decision**: Emit standard ACF JSON definitions (one JSON file per field group or a bundle of ACF JSON files) in the standard ACF sync format (`acf-json/group_<key>.json`), while also supporting programmatic PHP registration array emission.
- **Rationale**:
  - ACF JSON is the industry-standard version-controllable, portable, deterministic format for ACF Pro and ACF 6+.
  - WordPress/ACF auto-syncs field groups from `acf-json/` directly without requiring database imports or manual sync clicks if configured.
  - Highly testable with snapshot tests and byte-for-byte deterministic equality.
- **Alternatives Considered**:
  - *PHP `acf_add_local_field_group()` only*: Harder to inspect in the ACF UI when editing isn't allowed, and cannot be managed via native ACF sync if needed.
  - *ACF JSON only*: PHP registration can be useful in headless environments where plugins are purely code-driven. We provide ACF JSON as the primary target and a PHP renderer utility.

### Decision 3: Deterministic Key and Name Strategy
- **Decision**:
  - Field Group Keys: `group_sitespec_<entity_slug>`
  - Field Keys: `field_<entity_slug>_<field_slug>` (for nested sub-fields: `field_<entity_slug>_<parent_slug>_<child_slug>`)
  - Machine Names: Sanitized `snake_case` corresponding to SiteSpec field names.
  - Collision Handling: Check against WordPress core post fields (`post_title`, `post_content`, `post_excerpt`, `post_date`, `post_status`, `ID`, `menu_order`). If colliding, prefix with `cf_` or entity namespace (e.g. `cf_title` or `<entity>_title`).
- **Rationale**:
  - ACF strictly requires globally unique `key` properties starting with `group_` and `field_`.
  - Deterministic naming ensures re-running the generator preserves existing postmeta without re-keying fields in the database.
- **Alternatives Considered**:
  - *Random UUID or Hash-only keys (`field_6182a9...`)*: While ACF defaults to random hex keys, using deterministic slug paths (`field_service_hero_title`) makes debugging, testing, and schema diffs readable and deterministic. If names are too long, a deterministic short-hash suffix is appended.

### Decision 4: Supported Field Type Mapping Matrix (v1)
| SiteSpec Field Type | Canonical Content Type | ACF Field Type | Notes & Defaults |
|:---|:---|:---|:---|
| `text` | `String` | `text` | Maps `minLength`, `maxLength`, `placeholder`, `default_value` |
| `textarea` | `Text` | `textarea` | Maps `rows`, `maxLength`, `placeholder` |
| `richText` | `RichText` | `wysiwyg` | Default tabs: `all`, toolbar: `full`, media_upload: 1 |
| `number` | `Number` | `number` | Maps `min`, `max`, `step` |
| `boolean` | `Boolean` | `true_false` | Default UI toggle switch style (`ui: 1`) |
| `select` | `Enum / Choice` | `select` | Maps `options` -> `choices: Record<string, string>`, `allow_null`, `multiple` |
| `image` | `Media (Image)` | `image` | Return format: `array` (id, url, alt), library: `all` |
| `gallery` | `Media (Gallery)` | `gallery` | Return format: `array`, min/max images mapping |
| `file` | `Media (File)` | `file` | Return format: `array`, mime_types filter |
| `date` | `Date` | `date_picker` | Display format: `Y-m-d`, return format: `Y-m-d` |
| `url` | `URL` | `url` | Standard URL validation |
| `email` | `Email` | `email` | Standard email validation |
| `relationship` | `Reference` | `relationship` / `post_object` | Post type filtering based on target entity. If max = 1 -> `post_object` (single selection). If max > 1 or unbounded -> `relationship` (or multi post_object). |
| `repeater` | `Repeater` | `repeater` | `sub_fields`, `min`, `max`, layout: `table` or `block` |
| `group` | `Group` | `group` | `sub_fields`, layout: `block` |

### Decision 5: Relationship Modeling Strategy
- **Decision**:
  - One-to-One / Many-to-One (single target): Emit ACF `post_object` (or `relationship` with `max: 1`, `multiple: 0`), filtered strictly by `post_type: [<target_entity_slug>]`.
  - One-to-Many / Many-to-Many (multi target): Emit ACF `relationship` with `post_type: [<target_entity_slug>]`, `min` and `max` constraints derived from SiteSpec relationship cardinality.
  - Return Format: Always `id` (or `object`), keeping database storage efficient as post IDs without coupling to GraphQL or REST output formatting.
- **Rationale**:
  - Keeps relationship declarations pure and independent of frontend querying concerns.
  - Integrates natively with WordPress post relationships.

### Decision 6: Compound Structures & Nesting Boundaries (v1)
- **Decision**:
  - Support `group` (compound object) and `repeater` (array of compound objects).
  - Nesting limit for v1: Depth of 2.
    - Allowed: Group -> Scalar fields; Repeater -> Scalar fields; Group -> Repeater -> Scalar fields; Repeater -> Group -> Scalar fields.
    - Disallowed in v1: Repeater -> Repeater (nested repeaters).
  - Flexible Content and Clone fields are explicitly out of scope for v1.
- **Rationale**:
  - Nested repeaters introduce severe performance issues in WordPress postmeta (exponential meta row multiplication) and complex UI quirks in standard ACF. Restricting to depth 2 covers 95% of real-world use cases cleanly while maintaining high performance.

### Decision 7: Regeneration and Source-of-Truth Authority
- **Decision**:
  - ACF definitions are 100% derived artifacts.
  - Each generated JSON or PHP file contains anti-tampering provenance metadata:
    `"description": "DO NOT EDIT DIRECTLY. Generated deterministically by @sitespec/acf-adapter from SiteSpec. Any manual changes in WP Admin will be overwritten on regeneration."`
  - When fields are removed in SiteSpec, they are omitted from the generated field group. Existing postmeta in the WordPress database remains untouched (ACF simply ceases displaying/editing it).
- **Rationale**:
  - Strictly preserves SiteSpec as canonical authority while preventing data loss in production WordPress databases.

