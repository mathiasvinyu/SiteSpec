export interface WordPressAdapterOptions {
  pluginSlug?: string;
  pluginName?: string;
  phpNamespace?: string;
  prefix?: string;
  restNamespace?: string;
  overwrite?: boolean;
}

export interface ValidationIssue {
  path: string;
  message: string;
  severity: 'error' | 'warning';
}

export interface ValidationResult {
  valid: boolean;
  errors: ValidationIssue[];
  warnings: ValidationIssue[];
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
  slug: string;
  withFront: boolean;
  hierarchical?: boolean;
}

export interface CPTDefinition {
  key: string;
  sourceEntityId: string;
  labels: CPTLabels;
  description: string;
  public: boolean;
  hierarchical: boolean;
  hasArchive: boolean | string;
  rewrite: CPTRewriteOptions;
  supports: string[];
  showInRest: boolean;
  restBase: string;
  restControllerClass?: string;
  menuIcon?: string;
  menuPosition?: number;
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

export interface TaxonomyDefinition {
  key: string;
  sourceTaxonomyId: string;
  objectTypes: string[];
  isBuiltIn: boolean;
  labels: TaxonomyLabels;
  description: string;
  hierarchical: boolean;
  public: boolean;
  showUi: boolean;
  showAdminColumn: boolean;
  showInRest: boolean;
  restBase: string;
  rewrite: TaxonomyRewriteOptions;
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

export interface MenuDefinition {
  locationKey: string;
  title: string;
  items: MenuItemDefinition[];
}

export interface MenuLocationDefinition {
  key: string;
  description: string;
}

export interface NavigationDefinition {
  locations: MenuLocationDefinition[];
  menus: MenuDefinition[];
}

export interface RegisteredOptionDefinition {
  name: string;
  type: 'string' | 'boolean' | 'integer' | 'number' | 'array' | 'object';
  description: string;
  sanitizeCallback?: string;
  showInRest: {
    schema: Record<string, unknown>;
  };
  defaultValue: unknown;
}

export interface SettingsDefinition {
  coreOptions: {
    blogname: string;
    blogdescription: string;
    wplang: string;
  };
  globalSettingsGroup: string;
  settings: RegisteredOptionDefinition[];
}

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

export interface WordPressManifest {
  adapterVersion: string;
  specId: string;
  specHash: string;
  cpts: Record<string, string>;
  taxonomies: Record<string, string>;
  menuLocations: string[];
  settingsKeys: string[];
  metaKeys: string[];
}

export interface WordPressModelDefinition {
  provenance: ProvenanceMetadata;
  postTypes: CPTDefinition[];
  taxonomies: TaxonomyDefinition[];
  navigation: NavigationDefinition;
  settings: SettingsDefinition;
  relationships: RelationshipDefinition[];
  manifest: WordPressManifest;
}

export interface GeneratedFile {
  relativePath: string;
  content: string;
  encoding: 'utf-8';
}

export interface WordPressArtifactBundle {
  manifest: WordPressManifest;
  files: GeneratedFile[];
}

