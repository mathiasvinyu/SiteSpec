# Data Model: WordPress Adapter v1 (Intermediate Model Definition)

**Feature**: `specs/004-wp-adapter-v1`  
**Purpose**: Abstract Intermediate Representation (WP-IR) bridging SiteSpec content models and target WordPress outputs.

---

## 1. Top-Level Container: `WordPressModelDefinition`

```typescript
export interface WordPressModelDefinition {
  provenance: ProvenanceMetadata;
  postTypes: CPTDefinition[];
  taxonomies: TaxonomyDefinition[];
  navigation: NavigationDefinition;
  settings: SettingsDefinition;
  relationships: RelationshipDefinition[];
  manifest: WordPressManifest;
}

export interface ProvenanceMetadata {
  generator: string;
  generatorVersion: string;
  specId: string;
  specVersion: string;
  specHash: string;
  generatedAt: string;
  warningNotice: string;
}
```

---

## 2. Custom Post Type Definition (`CPTDefinition`)

```typescript
export interface CPTDefinition {
  key: string;                    // WordPress post type identifier (<= 20 chars, snake_case)
  sourceEntityId: string;         // Originating SiteSpec entity ID
  labels: CPTLabels;              // Complete WordPress label dictionary
  description: string;
  public: boolean;                // Default: true
  hierarchical: boolean;          // From SiteSpec entity hierarchy
  hasArchive: boolean | string;   // Archive slug or boolean
  rewrite: CPTRewriteOptions;
  supports: string[];             // ['title', 'editor', 'thumbnail', 'excerpt', 'revisions', 'page-attributes']
  showInRest: boolean;            // Default: true (for headless)
  restBase: string;               // REST API endpoint slug
  restControllerClass?: string;
  menuIcon?: string;              // Dashicon identifier or fallback
  menuPosition?: number;
}

export interface CPTLabels {
  name: string;
  singularName: string;
  menuName: string;
  nameAdminBar: string;
  addNew: string;
  addNewItem: string;
  newItem: string;
  editItem: string;
  viewItem: string;
  allItems: string;
  searchItems: string;
  parentItemColon?: string;
  notFound: string;
  notFoundInTrash: string;
}

export interface CPTRewriteOptions {
  slug: string;                   // URL slug (kebab-case)
  withFront: boolean;
  hierarchical?: boolean;
}
```

---

## 3. Taxonomy Definition (`TaxonomyDefinition`)

```typescript
export interface TaxonomyDefinition {
  key: string;                    // Taxonomy identifier (<= 32 chars, snake_case)
  sourceTaxonomyId: string;       // Originating SiteSpec taxonomy ID
  objectTypes: string[];          // Associated CPT keys
  isBuiltIn: boolean;             // true if 'category' or 'post_tag'
  labels: TaxonomyLabels;
  description: string;
  hierarchical: boolean;          // true for category-style, false for tag-style
  public: boolean;
  showUi: boolean;
  showAdminColumn: boolean;
  showInRest: boolean;            // Default: true (for headless)
  restBase: string;
  rewrite: TaxonomyRewriteOptions;
}

export interface TaxonomyLabels {
  name: string;
  singularName: string;
  searchItems: string;
  allItems: string;
  parentItem?: string;
  parentItemColon?: string;
  editItem: string;
  updateItem: string;
  addNewItem: string;
  newItemName: string;
  menuName: string;
}

export interface TaxonomyRewriteOptions {
  slug: string;
  hierarchical: boolean;
  withFront: boolean;
}
```

---

## 4. Navigation Definition (`NavigationDefinition`)

```typescript
export interface NavigationDefinition {
  locations: MenuLocationDefinition[];
  menus: MenuDefinition[];
}

export interface MenuLocationDefinition {
  key: string;                    // Location key (e.g. 'primary-header', 'footer')
  description: string;
}

export interface MenuDefinition {
  locationKey: string;
  title: string;
  items: MenuItemDefinition[];
}

export interface MenuItemDefinition {
  id: string;
  title: string;
  url: string;
  target?: '_blank' | '_self';
  order: number;
  parentId?: string;
  children?: MenuItemDefinition[];
}
```

---

## 5. Settings Definition (`SettingsDefinition`)

```typescript
export interface SettingsDefinition {
  coreOptions: {
    blogname: string;
    blogdescription: string;
    wplang: string;
  };
  globalSettingsGroup: string;    // e.g. 'sitespec_global_settings'
  settings: RegisteredOptionDefinition[];
}

export interface RegisteredOptionDefinition {
  name: string;                   // Option key in wp_options
  type: 'string' | 'boolean' | 'integer' | 'number' | 'array' | 'object';
  description: string;
  sanitizeCallback?: string;
  showInRest: {
    schema: Record<string, unknown>; // JSON Schema definition for REST validation
  };
  defaultValue: unknown;
}
```

---

## 6. Relationship Definition (`RelationshipDefinition`)

```typescript
export type RelationshipKind = 'parent-child' | 'taxonomy' | 'post-meta-reference';

export interface RelationshipDefinition {
  kind: RelationshipKind;
  sourceEntityKey: string;
  targetEntityKey?: string;
  cardinality: 'one-to-one' | 'one-to-many' | 'many-to-many';
  taxonomyKey?: string;
  metaKey?: string;
  metaSchema?: {
    type: 'integer' | 'array';
    itemsType?: 'integer';
    description: string;
  };
}
```

---

## 7. Artifact Bundle & Manifest (`WordPressArtifactBundle`)

```typescript
export interface WordPressArtifactBundle {
  manifest: WordPressManifest;
  files: GeneratedFile[];
}

export interface GeneratedFile {
  relativePath: string;           // e.g. 'plugin.php', 'inc/post-types.php'
  content: string;
  encoding: 'utf-8';
}

export interface WordPressManifest {
  adapterVersion: string;
  specId: string;
  specHash: string;
  cpts: Record<string, string>;   // CPT Key -> Entity ID
  taxonomies: Record<string, string>; // Taxonomy Key -> Taxonomy ID
  menuLocations: string[];
  settingsKeys: string[];
  metaKeys: string[];
}
```

