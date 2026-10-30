export type GraphQLScalarType =
  | 'String'
  | 'Int'
  | 'Float'
  | 'Boolean'
  | 'ID'
  | 'MediaItem'
  | 'Date';

export interface GraphQLFieldDefinition {
  name: string;
  fieldName: string;
  type: GraphQLScalarType | string;
  isList: boolean;
  isNullable: boolean;
  description?: string;
  enumTypeName?: string;
  enumValues?: string[];
  subFields?: GraphQLFieldDefinition[];
}

export interface GraphQLEntityExposure {
  entityKey: string;
  postType: string;
  graphqlSingleName: string;
  graphqlPluralName: string;
  description?: string;
  hierarchical: boolean;
  rootQuerySingle: string;
  rootQueryPlural: string;
}

export interface GraphQLTaxonomyExposure {
  taxonomyKey: string;
  taxonomySlug: string;
  connectedPostTypes: string[];
  graphqlSingleName: string;
  graphqlPluralName: string;
  hierarchical: boolean;
}

export interface GraphQLFieldGroupExposure {
  targetPostType: string;
  title: string;
  graphqlFieldName: string;
  graphqlTypeName?: string;
  fields: GraphQLFieldDefinition[];
}

export interface GraphQLRelationshipExposure {
  sourceEntity: string;
  sourcePostType: string;
  sourceType: string;
  fieldName: string;
  targetEntity: string;
  targetType: string;
  cardinality: 'one-to-one' | 'one-to-many' | 'many-to-many';
  storageType: 'post_meta' | 'acf_relationship';
  storageKey: string;
}

export interface GraphQLSettingsExposure {
  queryFieldName: string;
  typeName: string;
  fields: GraphQLFieldDefinition[];
}

export interface GraphQLSymbolMapping {
  siteSpecId: string;
  kind: 'entity' | 'taxonomy' | 'field' | 'relationship' | 'settings';
  wpSlug: string;
  graphqlType?: string;
  graphqlField?: string;
}

export interface GraphQLSchemaModel {
  meta: {
    siteSpecId: string;
    siteSpecVersion?: string;
    specHash: string;
    adapterVersion: string;
    generatedAt: string;
  };
  entities: GraphQLEntityExposure[];
  taxonomies: GraphQLTaxonomyExposure[];
  fieldGroups: GraphQLFieldGroupExposure[];
  relationships: GraphQLRelationshipExposure[];
  settings?: GraphQLSettingsExposure;
  symbols: Record<string, GraphQLSymbolMapping>;
}

