# Phase 1 Data Model: SiteSpec v1 (`001-define-sitespec-v1`)

**Branch**: `001-define-sitespec-v1` | **Date**: 2026-10-28 | **Spec**: [spec.md](./spec.md) | **Research**: [research.md](./research.md)

## 1. Root Aggregate: `SiteSpecDocument` (`SiteSpecV1`)

The root document represents a complete, immutable, versioned business website specification.

| Field | Type | Required | Constraints / Description |
|-------|------|----------|---------------------------|
| `$schema` | `string (URI)` | Optional | Defaults to `"https://schemas.sitespec.org/v1/sitespec.schema.json"` |
| `specVersion` | `string (SemVer)` | **Mandatory** | Must match `^1\.\d+\.\d+$` (`"1.0.0"` for v1.0) (`VAL-SYN-002`) |
| `metadata` | `Metadata` | **Mandatory** | Governance, lifecycle status, content hash, and provenance |
| `site` | `Site` | **Mandatory** | Website-level identity, locales, audiences, goals, SEO, and compliance |
| `business` | `Business` | **Mandatory** | Real-world organization context, brand voice, contacts, and trust signals |
| `designSystem` | `DesignSystem` | **Mandatory** | Brand settings, colour palette/semantic tokens, typography, spacing, layout, effects |
| `contentModel` | `ContentModel` | **Mandatory** | Taxonomies, content types, fields, relationships, and optional `seedEntries` |
| `pageTemplates` | `PageTemplate[]` | **Mandatory** | Non-empty array ($\ge 1$) of reusable structural page archetypes |
| `pages` | `Page[]` | **Mandatory** | Non-empty array ($\ge 1$) containing exactly one `isHome: true` static page |
| `navigation` | `Navigation[]` | **Mandatory** | Non-empty array ($\ge 1$) of named navigation menus |
| `forms` | `Form[]` | Optional | Declarative lead-capture/interactive forms (mandatory if referenced by `form-section`) |
| `assets` | `AssetDescriptor[]` | Optional | Logical registry of brand/media assets with dimensions and `altText` |
| `deploymentProfiles` | `DeploymentProfile[]` | Optional | Vendor-neutral runtime rendering, caching, redirect, and security profiles |
| `extensions` | `Record<string, unknown>` | Optional | Namespaced extension envelope (keys must match `^x-[a-z0-9-]+$`) |

---

## 2. Governance & Lifecycle Entity: `Metadata`

### Fields

| Field | Type | Required | Constraints / Description |
|-------|------|----------|---------------------------|
| `id` | `KebabId` | **Mandatory** | Matches `^[a-z][a-z0-9-]{1,62}[a-z0-9]$` |
| `version` | `SemVer` | **Mandatory** | Blueprint revision semantic version (e.g., `"1.0.0"`) |
| `status` | `LifecycleStatus` | **Mandatory** | `"draft"` \| `"in_review"` \| `"approved"` \| `"archived"` |
| `createdAt` | `ISO8601DateTime` | **Mandatory** | Creation timestamp |
| `updatedAt` | `ISO8601DateTime` | **Mandatory** | Last modification timestamp |
| `contentHash` | `Sha256Digest` | **Mandatory** | Matches `^sha256:[a-f0-9]{64}$` (canonical content digest) |
| `authors` | `AuthorEntry[]` | **Mandatory** | Non-empty list of `{ name: string, role?: string }` |
| `approval` | `ApprovalRecord` | Conditional | **Mandatory** when `status === "approved"` (`{ approvedBy: string, approvedAt: ISO8601DateTime }`) |
| `description` | `string` | Optional | Human summary of blueprint scope |

### State Transitions (`metadata.status`)

```mermaid
stateDiagram-v2
    [*] --> draft
    draft --> in_review : Submit for stakeholder review (VAL-SYN + VAL-REF pass)
    in_review --> draft : Request changes
    in_review --> approved : Human sign-off + zero error diagnostics (VAL-SYN + VAL-REF + VAL-CON)
    approved --> draft : New blueprint revision (increments metadata.version)
    approved --> archived : Retire snapshot
```

- **Invariant**: A specification can only transition to or validate as `status: "approved"` when:
  1. Zero `error`-severity diagnostics are emitted across `VAL-SYN`, `VAL-REF`, and `VAL-CON`.
  2. `metadata.approval.approvedBy` and `metadata.approval.approvedAt` are present and non-empty.
  3. `metadata.contentHash` matches the computed SHA-256 digest of the canonicalized specification content.

---

## 3. Digital Property & Organization Entities: `Site` & `Business`

### 3.1 `Site`

| Field | Type | Required | Constraints / Description |
|-------|------|----------|---------------------------|
| `id` | `KebabId` | **Mandatory** | Unique site identifier |
| `name` | `string` | **Mandatory** | Primary website title |
| `tagline` | `string` | Optional | Supporting site tagline |
| `primaryDomain` | `string (URL)` | **Mandatory** | Canonical `https://` origin |
| `locales` | `LocaleConfig` | **Mandatory** | `{ default: BCP47Tag, supported: BCP47Tag[] }` where `supported` includes `default` (`VAL-CON-004`) |
| `audiences` | `Audience[]` | **Mandatory** | Non-empty array of `{ id: KebabId, name: string, needs: string[] }` |
| `goals` | `ConversionGoal[]` | **Mandatory** | Non-empty array of `{ id: KebabId, name: string, priority: "primary" \| "secondary", targetPageId: KebabId, targetFormId?: KebabId }` |
| `seo` | `GlobalSeoConfig` | **Mandatory** | `{ titleTemplate, defaultDescription, defaultOpenGraphImageAssetId?, robotsDefault: { index, follow }, structuredDataTypes }` |
| `compliance` | `ComplianceConfig` | **Mandatory** | `{ privacyPolicyPageId?: KebabId, cookieConsentRequired: boolean, accessibilityTarget: "WCAG-2.1-AA" \| "WCAG-2.1-AAA" }` |
| `extensions` | `ExtensionMap` | Optional | Namespaced `x-*` extensions |

### 3.2 `Business`

| Field | Type | Required | Constraints / Description |
|-------|------|----------|---------------------------|
| `legalName` | `string` | **Mandatory** | Registered corporate name |
| `brandName` | `string` | **Mandatory** | Public-facing brand name |
| `industry` | `string` | **Mandatory** | Primary sector classification |
| `foundedYear` | `integer` | Optional | Valid year (`1800..2100`) |
| `summary` | `string` | **Mandatory** | Concise business overview |
| `valueProposition` | `string` | **Mandatory** | Core differentiation statement |
| `brandVoice` | `BrandVoice` | **Mandatory** | `{ tone: string[], styleGuidelines: string[] }` |
| `contacts` | `ContactChannels` | **Mandatory** | `{ primaryEmail: Email, primaryPhone?: string, pressEmail?: Email, supportEmail?: Email }` |
| `socialProfiles` | `SocialProfile[]` | Optional | Array of `{ platform: string, url: URL }` |
| `trustSignals` | `TrustSignal[]` | Optional | Array of `{ id: KebabId, label: string, category: "certification" \| "accreditation" \| "metric" \| "award" \| "guarantee" }` |
| `extensions` | `ExtensionMap` | Optional | Namespaced `x-*` extensions |

---

## 4. Visual Token Contract: `DesignSystem`

| Sub-Section | Required | Key Attributes & Constraints |
|-------------|----------|------------------------------|
| `brand` | **Mandatory** | `personality: string[]`, `visualDensity: "spacious" \| "balanced" \| "compact"`, `surfaceStyle: "flat" \| "subtle-elevation" \| "bordered" \| "glass"`, `cornerStyle: "sharp" \| "rounded" \| "pill"`, `logos?: { primaryAssetId, inverseAssetId?, monochromeAssetId? }` |
| `colors` | **Mandatory** | `contrastTarget: "WCAG-AA" \| "WCAG-AAA"`, `palette: Record<string, string \| Record<string, ColorValue>>`, `semantic: { light: SemanticColorTokens, dark?: SemanticColorTokens }`. All 22 semantic colour roles in `semantic.light` are mandatory (`VAL-CON-005`). |
| `typography` | **Mandatory** | `fontFamilies: { heading: FontDef, body: FontDef, mono?: FontDef, accent?: FontDef }`, `scale: { display, h1, h2, h3, h4, h5?, h6?, lead, body, bodySmall, caption, overline, button }` |
| `spacing` | **Mandatory** | `baseUnit: DimensionValue`, `tokens: { none, "2xs"?, xs, sm, md, lg, xl, "2xl", "3xl"?, sectionY, sectionYLarge }` |
| `layout` | **Mandatory** | `maxContainerWidth: DimensionValue`, `columns: integer (1..24)`, `gutter: DimensionValue`, `breakpoints: { sm: number, md: number, lg: number, xl: number, "2xl": number }` |
| `effects` | **Mandatory** | `radii: { none, sm, md, lg, xl?, full }`, `elevation: Record<"none" \| "xs" \| "sm" \| "md" \| "lg" \| "overlay", ElevationToken>`, `motion: { durations: { fast, normal, slow }, easingProfile: "standard" \| "decelerate" \| "accelerate", respectReducedMotion: true }` |

---

## 5. Abstract Content Schema: `ContentModel`

### 5.1 `ContentType` (`contentModel.contentTypes[]`)

| Field | Type | Required | Constraints / Description |
|-------|------|----------|---------------------------|
| `id` | `KebabId` | **Mandatory** | Globally unique within `contentTypes` (`VAL-REF-001`) |
| `name` | `string` | **Mandatory** | Singular human label |
| `pluralName` | `string` | **Mandatory** | Plural human label |
| `kind` | `"collection" \| "singleton"` | **Mandatory** | Multi-record collection vs. single global record |
| `routeable` | `boolean` | **Mandatory** | If `true`, requires `slugField` and at least one bound `collectionDetail` page (`VAL-CON-003`) |
| `identifierField` | `CamelId` | **Mandatory** | Must reference an existing field `id` in `fields[]` |
| `slugField` | `CamelId` | Conditional | **Mandatory** when `routeable: true`; must reference a `slug`-type field in `fields[]` |
| `taxonomies` | `KebabId[]` | Optional | Each ID must resolve to `contentModel.taxonomies[].id` (`VAL-REF-002`) |
| `publishingPolicy` | `PublishingPolicy` | **Mandatory** | `{ supportsDrafts: boolean, defaultSort?: { field: CamelId, direction: "asc" \| "desc" } }` |
| `fields` | `FieldDefinition[]` | **Mandatory** | Non-empty ordered list of fields |

### 5.2 `FieldDefinition` (`contentType.fields[]`)

- **18 Canonical `type` Enumerations**:
  - Textual: `shortText`, `longText`, `richText`, `slug`, `email`, `url`, `phone`
  - Numeric & Temporal: `integer`, `decimal`, `boolean`, `date`, `dateTime`, `time`
  - Selection: `enum` (requires `options: [{ value, label }]`; optional `multiple: boolean`)
  - Media: `media` (references `assets[].id`; optional `multiple: boolean`)
  - Composite:
    - `object`: requires `subFields: LeafFieldDefinition[]` (max composite nesting depth = 1)
    - `repeater`: requires `subFields: LeafFieldDefinition[]` (max composite nesting depth = 1)
    - `flexibleBlocks`: requires `blocks: [{ id: KebabId, label: string, fields: LeafFieldDefinition[] }]` (max composite nesting depth = 1)
  - Geospatial: `locationPoint` (`{ street, city?, region?, postalCode, country?, lat?, lng? }`)

### 5.3 `Relationship` (`contentModel.relationships[]`)

| Field | Type | Required | Constraints / Description |
|-------|------|----------|---------------------------|
| `id` | `KebabId` | **Mandatory** | Unique relationship ID |
| `sourceContentTypeId` | `KebabId` | **Mandatory** | Owning Content Type ID (`VAL-REF-002`) |
| `sourceFieldId` | `CamelId` | **Mandatory** | Owning relation field name (must not collide with scalar `fields[].id` on source type) |
| `targetContentTypeId` | `KebabId` | **Mandatory** | Target Content Type ID (`VAL-REF-002`) |
| `inverseFieldId` | `CamelId` | Optional | Inverse relation field name on target Content Type |
| `cardinality` | `"oneToOne" \| "oneToMany" \| "manyToOne" \| "manyToMany"` | **Mandatory** | Determines scalar ID vs. ID array binding in `seedEntries` |
| `required` | `boolean` | **Mandatory** | Whether forward relation is required on source entries |
| `minItems` / `maxItems` | `integer` | Optional | Bounds for `oneToMany` / `manyToMany` relations |
| `onDelete` | `"restrict" \| "setNull" \| "cascade"` | **Mandatory** | Referential integrity policy |

### 5.4 `Taxonomy` (`contentModel.taxonomies[]`)

- `id` (`KebabId`), `name`, `pluralName`, `hierarchical` (`boolean`), `applicableContentTypes` (`KebabId[]`), `selectionCardinality` (`"single" | "multiple"`), `terms` (`[{ id, slug, label, description?, parentId? }]` — must be acyclic per `VAL-REF-004`).

---

## 6. Page, Template & Component Composition Model

### 6.1 `PageTemplate` (`pageTemplates[]`)

- `id` (`KebabId`), `name` (`string`), `regions` (`[{ id: "header" | "hero" | "main" | "sidebar" | "beforeFooter" | "footer", disposition: "fullBleed" | "contained" | "twoColumnAsymmetric" | "splitScreen" }]`), `chrome` (`{ showPrimaryHeader, showUtilityHeader, showBreadcrumbs, showFooter }`), `pinnedComponents?` (`ComponentInstance[]`).

### 6.2 `Page` (`pages[]`)

| Field | Type | Required | Constraints / Description |
|-------|------|----------|---------------------------|
| `id` | `KebabId` | **Mandatory** | Unique page ID |
| `kind` | `PageKind` | **Mandatory** | `"static"` \| `"collectionIndex"` \| `"collectionDetail"` \| `"taxonomyArchive"` \| `"system"` |
| `title` | `string` | **Mandatory** | Page title (supports `{item.*}` tokens on dynamic pages) |
| `slug` | `string` | **Mandatory** | `""` or `"/"` for home; lowercase `kebab-case` or `{slug}` token |
| `path` | `string` | **Mandatory** | Normalized route path starting with `/` |
| `routePattern` | `string` | Conditional | **Mandatory** for `collectionDetail` and `taxonomyArchive` |
| `parentId` | `KebabId` | Optional | Must resolve to an existing page without cycles (`VAL-REF-004`) |
| `breadcrumbParentId` | `KebabId` | Optional | Must resolve to an existing page |
| `isHome` | `boolean` | **Mandatory** | Exactly one `static` page must set `isHome: true` and `path: "/"` (`VAL-CON-001`) |
| `contentTypeId` | `KebabId` | Conditional | **Mandatory** when `kind` is `"collectionIndex"` or `"collectionDetail"` |
| `taxonomyId` | `KebabId` | Conditional | **Mandatory** when `kind` is `"taxonomyArchive"` |
| `templateId` | `KebabId` | **Mandatory** | Must resolve to `pageTemplates[].id` |
| `seo` | `PageSeoContract` | **Mandatory** | `{ title, description, canonicalStrategy: "self" \| "custom", customCanonicalUrl?, robots?, openGraph?, structuredDataTypes }` |
| `sections` | `ComponentInstance[]` | **Mandatory** | Non-empty ordered list of component instances |

### 6.3 Strict Per-Component Contract Table (16 Canonical `componentType`s)

Every `ComponentInstance` declares `id`, `componentType`, `intent`, `variant`, `region`, `themeOverride?`, `props?`, `dataBindings?`, `slots?`, `emptyState`, and `extensions?`. Unrecognized keys in `props` or `dataBindings` fail `VAL-SYN-004`.

| # | `componentType` | Allowed `props` Keys (Closed Schema) | Allowed `dataBindings` Slots & Target |
|---|-----------------|--------------------------------------|---------------------------------------|
| 1 | `hero-banner` | `overline?`, `headline` (req), `subheadline?`, `mediaAssetId?`, `primaryCta?`, `secondaryCta?`, `badgeItems?` | Optional `featuredItem` (`contentType` / `business`) |
| 2 | `page-header` | `overline?`, `headline` (req), `subheadline?`, `showBreadcrumbs?` | None (or `currentPageItem` context) |
| 3 | `feature-grid` | `overline?`, `headline` (req), `subheadline?`, `columns?` (`2..4`), `items` (`[{ title, description, icon? }]`) | Optional `items` (`contentType`) |
| 4 | `split-content` | `overline?`, `headline` (req), `body` (req, `richText`), `mediaAssetId?`, `mediaPosition?` (`"left" \| "right"`), `cta?` | Optional `item` (`contentType` / `business`) |
| 5 | `stats-band` | `overline?`, `headline?`, `items` (req, `[{ value, label, context? }]`) | Optional `items` (`business.trustSignals`) |
| 6 | `process-steps` | `overline?`, `headline` (req), `subheadline?`, `steps` (req, `[{ stepNumber?, title, description }]`) | None |
| 7 | `collection-grid` | `overline?`, `headline?`, `subheadline?`, `columns?` (`1..4`), `enableTaxonomyFilter?`, `filterTaxonomyId?`, `enablePagination?` | **Required** `items` (`source: "contentType"`, `mode: "collection"`) |
| 8 | `collection-featured` | `overline?`, `headline` (req), `subheadline?`, `layoutStyle?` | **Required** `items` (`source: "contentType"`, `mode: "collection" \| "single"`) |
| 9 | `collection-detail-view` | `showTableOfContents?`, `showShareLinks?`, `showRelatedItems?` | **Required** `item` (`source: "currentPageItem"`, `mode: "single"`) |
| 10 | `testimonial-showcase` | `overline?`, `headline?`, `layout?` | **Required** `items` (`source: "contentType"`, `mode: "collection"`) |
| 11 | `logo-cloud` | `overline?`, `headline?`, `assetIds` (`KebabId[]`) | Optional `items` (`contentType`) |
| 12 | `trust-badges` | `overline?`, `headline?`, `trustSignalIds?` (`KebabId[]`), `items?` (`[{ label, category? }]`) | Optional `items` (`business`) |
| 13 | `cta-banner` | `overline?`, `headline` (req), `subheadline?`, `primaryCta` (req), `secondaryCta?` | None |
| 14 | `form-section` | `overline?`, `headline` (req), `supportingCopy?`, `showContactChannels?` | **Required** `form` (`source: "form"`, `formId: KebabId`) |
| 15 | `faq-accordion` | `overline?`, `headline` (req), `subheadline?`, `items?` (`[{ question, answer }]`) | Optional `items` (`contentType`) |
| 16 | `location-directory` | `overline?`, `headline` (req), `subheadline?`, `showMapHint?` | **Required** `items` (`source: "contentType"`, `mode: "collection"`) |
| 17* | `rich-text-block` | `overline?`, `headline?`, `content` (req, `richText`) | Optional `item` (`currentPageItem`) |
| 18* | `media-gallery` | `overline?`, `headline?`, `assetIds?` (`KebabId[]`), `columns?` (`2..4`) | Optional `items` (`contentType`) |
| 19* | `pricing-table` | `overline?`, `headline` (req), `subheadline?`, `tiers` (req, `[{ name, price, period?, description?, features: string[], cta, highlighted? }]`) | Optional `items` (`contentType`) |
| 20* | `comparison-matrix` | `overline?`, `headline` (req), `columns` (req, `string[]`), `rows` (req, `[{ feature, values: (string \| boolean)[] }]`) | None |

*(Note: The 6 categories in Section 7.2 of `spec.md` list these 20 concrete `componentType` tokens across the 16 functional archetypes; all 20 enum tokens are supported first-class in the schema registry.)*

