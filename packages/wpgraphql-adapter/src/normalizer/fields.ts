import type { SiteSpecV1 as SiteSpec } from '@sitespec/core';
import type { GraphQLFieldGroupExposure, GraphQLFieldDefinition, GraphQLScalarType } from '../types/ir.js';
import type { WPGraphQLAdapterOptions } from '../types/options.js';
import { toPascalCase, toCamelCase, toSnakeCase } from '../utils/naming.js';

export function mapFieldTypeToGraphQL(
  rawType: string,
  parentTypeName: string,
  fieldName: string
): { type: GraphQLScalarType | string; isList: boolean } {
  switch (rawType.toLowerCase()) {
    case 'text':
    case 'textarea':
    case 'email':
    case 'url':
    case 'richtext':
    case 'wysiwyg':
      return { type: 'String', isList: false };
    case 'number':
      return { type: 'Float', isList: false };
    case 'boolean':
    case 'true_false':
      return { type: 'Boolean', isList: false };
    case 'date':
    case 'date_picker':
      return { type: 'String', isList: false };
    case 'select':
      return { type: 'String', isList: false };
    case 'image':
    case 'file':
      return { type: 'MediaItem', isList: false };
    case 'gallery':
      return { type: 'MediaItem', isList: true };
    case 'group':
      return { type: `${parentTypeName}${toPascalCase(fieldName)}Record`, isList: false };
    case 'repeater':
      return { type: `${parentTypeName}${toPascalCase(fieldName)}Item`, isList: true };
    default:
      return { type: 'String', isList: false };
  }
}

export function normalizeFields(
  fields: any[],
  parentTypeName: string
): GraphQLFieldDefinition[] {
  const results: GraphQLFieldDefinition[] = [];

  for (const field of fields) {
    const rawName = field.name || field.id || field.slug;
    if (!rawName) continue;

    // Skip relationship fields (handled by relationship normalizer)
    if (field.type === 'relationship') continue;

    const fieldName = toCamelCase(rawName);
    const { type, isList } = mapFieldTypeToGraphQL(field.type || 'text', parentTypeName, fieldName);

    let subFields: GraphQLFieldDefinition[] | undefined;
    if ((field.type === 'group' || field.type === 'repeater') && Array.isArray(field.fields || field.sub_fields)) {
      const childTypeName = type.toString();
      subFields = normalizeFields(field.fields || field.sub_fields, childTypeName);
    }

    results.push({
      name: rawName,
      fieldName,
      type,
      isList,
      isNullable: !field.required,
      description: field.description || field.label,
      enumValues: Array.isArray(field.options) ? field.options : undefined,
      subFields
    });
  }

  return results;
}

export function normalizeFieldGroups(
  spec: SiteSpec,
  options?: WPGraphQLAdapterOptions
): GraphQLFieldGroupExposure[] {
  const entities = (spec as any).entities || (spec as any).content?.entities || {};
  const entityList = Array.isArray(entities) ? entities : Object.values(entities);

  const results: GraphQLFieldGroupExposure[] = [];

  for (const entity of entityList as any[]) {
    const rawKey = entity.slug || entity.id || entity.name;
    if (!rawKey) continue;

    const fields = entity.fields || entity.acf?.fields || [];
    if (!Array.isArray(fields) || fields.length === 0) continue;

    const postType = options?.wpManifest?.cpts?.find(c => c.name === rawKey || c.slug === rawKey)?.slug
      ?? toSnakeCase(rawKey);

    const baseEntityName = toPascalCase(rawKey);
    const entityTypeName = options?.typePrefix ? `${options.typePrefix}${baseEntityName}` : baseEntityName;
    const groupTypeName = `${entityTypeName}Details`;
    const groupFieldName = options?.acfFieldNamespace
      ?? `${toCamelCase(baseEntityName)}Details`;

    const normalizedFields = normalizeFields(fields, entityTypeName);

    if (normalizedFields.length > 0) {
      results.push({
        targetPostType: postType,
        title: `${entity.name || baseEntityName} Fields`,
        graphqlFieldName: groupFieldName,
        graphqlTypeName: groupTypeName,
        fields: normalizedFields
      });
    }
  }

  return results;
}

