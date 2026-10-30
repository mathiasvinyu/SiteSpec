# Data Model: WPGraphQL Adapter v1 (GraphQL-IR)

This document formalizes the **GraphQL Exposure Intermediate Representation (`GraphQL-IR`)**. The intermediate representation completely abstracts GraphQL schema exposure concepts away from concrete PHP strings, ensuring deterministic compilation and clean architectural boundaries.

```
SiteSpec (Canonical Model)
  + [Optional: WP Manifest]
  + [Optional: ACF Manifest]
         ↓
  [Normalizer Engine]
         ↓
  GraphQL-IR (Intermediate Representation)
         ↓
  [Deterministic Renderers]
         ↓
  wpgraphql-schema.php / plugin.php + manifest.json
```

---

## 1. Core Intermediate Representation (`GraphQL-IR`)

### `GraphQLSchemaModel`
Root container representing the entire generated GraphQL exposure configuration.

```typescript
export interface GraphQLSchemaModel {
  /** Metadata and provenance */
  meta: {
    siteSpecId: string;
    siteSpecVersion?: string;
    specHash: string;
    adapterVersion: string;
    generatedAt: string;
  };

  /** Exposed Custom Post Types */
  entities: GraphQLEntityExposure[];

  /** Exposed Taxonomies */
  taxonomies: GraphQLTaxonomyExposure[];

  /** Exposed ACF Field Groups & Sub-types */
  fieldGroups: GraphQLFieldGroupExposure[];

  /** Exposed Inter-Entity Relationships */
  relationships: GraphQLRelationshipExposure[];

  /** Exposed Global Site Settings */
  settings?: GraphQLSettingsExposure;

  /** Symbol dictionary mapping SiteSpec IDs to GraphQL Type & Field names */
  symbols: Record<string, GraphQLSymbolMapping>;
}
```

---

## 2. Entity Exposure Model

### `GraphQLEntityExposure`
Defines how a SiteSpec Entity / WordPress CPT is represented in the WPGraphQL schema.

```typescript
export interface GraphQLEntityExposure {
  /** SiteSpec entity key (e.g. 'service') */
  entityKey: string;

  /** WordPress post type slug (e.g. 'service') */
  postType: string;

  /** GraphQL Single Type Name (e.g. 'Service') */
  graphqlSingleName: string;

  /** GraphQL Plural Query Field Name (e.g. 'services') */
  graphqlPluralName: string;

  /** Description for schema documentation */
  description?: string;

  /** Whether hierarchical parent/child navigation is enabled */
  hierarchical: boolean;

  /** Root query single item field name (e.g. 'service') */
  rootQuerySingle: string;

  /** Root query collection connection field name (e.g. 'services') */
  rootQueryPlural: string;
}
```

---

## 3. Taxonomy Exposure Model

### `GraphQLTaxonomyExposure`
Defines how a SiteSpec taxonomy is exposed in the WPGraphQL schema.

```typescript
export interface GraphQLTaxonomyExposure {
  /** SiteSpec taxonomy key (e.g. 'service_category') */
  taxonomyKey: string;

  /** WordPress taxonomy slug (e.g. 'service_category') */
  taxonomySlug: string;

  /** Associated post types */
  connectedPostTypes: string[];

  /** GraphQL Single Type Name (e.g. 'ServiceCategory') */
  graphqlSingleName: string;

  /** GraphQL Plural Query Field Name (e.g. 'serviceCategories') */
  graphqlPluralName: string;

  /** Whether taxonomy terms support hierarchy */
  hierarchical: boolean;
}
```

---

## 4. Field & Field Group Exposure Model

### `GraphQLFieldGroupExposure`
Defines how ACF field groups attached to entities are exposed in GraphQL.

```typescript
export interface GraphQLFieldGroupExposure {
  /** Associated post type or location */
  targetPostType: string;

  /** Field group title */
  title: string;

  /** GraphQL field name on post type (e.g. 'serviceDetails') */
  graphqlFieldName: string;

  /** Dedicated GraphQL Object Type for this field group if nested */
  graphqlTypeName?: string;

  /** Fields exposed under this group */
  fields: GraphQLFieldDefinition[];
}

export type GraphQLScalarType =
  | 'String'
  | 'Int'
  | 'Float'
  | 'Boolean'
  | 'ID'
  | 'MediaItem'
  | 'Date';

export interface GraphQLFieldDefinition {
  /** SiteSpec field identifier (e.g. 'hero_title') */
  name: string;

  /** GraphQL field name in camelCase (e.g. 'heroTitle') */
  fieldName: string;

  /** GraphQL type (e.g. 'String', 'MediaItem', '[MediaItem]', 'PricingGroup') */
  type: GraphQLScalarType | string;

  /** Whether the field is a list/array */
  isList: boolean;

  /** Nullability in schema */
  isNullable: boolean;

  /** Description for GraphQL schema docs */
  description?: string;

  /** For select fields with fixed options, optional enum type name */
  enumTypeName?: string;
  enumValues?: string[];

  /** For compound types (Group, Repeater), child subfields */
  subFields?: GraphQLFieldDefinition[];
}
```

---

## 5. Relationship Exposure Model

### `GraphQLRelationshipExposure`
Defines how cross-entity relationships map to typed GraphQL connections or fields.

```typescript
export interface GraphQLRelationshipExposure {
  /** Source entity key (e.g. 'service') */
  sourceEntity: string;

  /** Source WordPress post type */
  sourcePostType: string;

  /** Source GraphQL type (e.g. 'Service') */
  sourceType: string;

  /** Field name on the source type (e.g. 'testimonials') */
  fieldName: string;

  /** Target entity key (e.g. 'testimonial') */
  targetEntity: string;

  /** Target GraphQL type (e.g. 'Testimonial') */
  targetType: string;

  /** Relationship cardinality */
  cardinality: 'one-to-one' | 'one-to-many' | 'many-to-many';

  /** Storage mechanism in WordPress/ACF ('post_meta' | 'acf_relationship') */
  storageType: 'post_meta' | 'acf_relationship';

  /** Underlying meta/ACF field key */
  storageKey: string;
}
```

---

## 6. Global Settings Exposure Model

### `GraphQLSettingsExposure`
Defines the schema for site-wide global settings and identity.

```typescript
export interface GraphQLSettingsExposure {
  /** Root query field name (e.g. 'siteSettings') */
  queryFieldName: string;

  /** GraphQL Object Type name (e.g. 'SiteSettings') */
  typeName: string;

  /** Sub-sections / fields in global settings */
  fields: GraphQLFieldDefinition[];
}
```

---

## 7. Symbol Mapping & Provenance

### `GraphQLSymbolMapping`
Maintains bidirectional traceability between SiteSpec keys, WordPress slugs, and GraphQL types/fields.

```typescript
export interface GraphQLSymbolMapping {
  siteSpecId: string;
  kind: 'entity' | 'taxonomy' | 'field' | 'relationship' | 'settings';
  wpSlug: string;
  graphqlType?: string;
  graphqlField?: string;
}
```

