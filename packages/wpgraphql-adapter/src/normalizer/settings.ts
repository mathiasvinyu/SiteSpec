import type { SiteSpecV1 as SiteSpec } from '@sitespec/core';
import type { GraphQLSettingsExposure, GraphQLFieldDefinition } from '../types/ir.js';
import type { WPGraphQLAdapterOptions } from '../types/options.js';
import { toCamelCase, toSnakeCase } from '../utils/naming.js';

export function normalizeSettings(
  spec: SiteSpec,
  options?: WPGraphQLAdapterOptions
): GraphQLSettingsExposure | undefined {
  const site = (spec as any).site || (spec as any).metadata?.site || {};
  const settings = (spec as any).settings || (spec as any).metadata?.settings || {};

  const fields: GraphQLFieldDefinition[] = [];

  if (site.name) {
    fields.push({
      name: 'blogname',
      fieldName: 'siteTitle',
      type: 'String',
      isList: false,
      isNullable: false,
      description: 'Site title'
    });
  }

  if (site.tagline) {
    fields.push({
      name: 'blogdescription',
      fieldName: 'siteTagline',
      type: 'String',
      isList: false,
      isNullable: true,
      description: 'Site tagline'
    });
  }

  // Flatten contact, business, social
  for (const [sectionKey, sectionVal] of Object.entries(settings)) {
    if (typeof sectionVal === 'object' && sectionVal !== null) {
      for (const [subKey, subVal] of Object.entries(sectionVal)) {
        if (typeof subVal === 'string' || typeof subVal === 'number' || typeof subVal === 'boolean') {
          const rawName = `${sectionKey}_${subKey}`;
          fields.push({
            name: rawName,
            fieldName: toCamelCase(rawName),
            type: typeof subVal === 'number' ? 'Float' : (typeof subVal === 'boolean' ? 'Boolean' : 'String'),
            isList: false,
            isNullable: true,
            description: `${sectionKey} ${subKey}`
          });
        }
      }
    } else if (typeof sectionVal === 'string' || typeof sectionVal === 'number' || typeof sectionVal === 'boolean') {
      fields.push({
        name: sectionKey,
        fieldName: toCamelCase(sectionKey),
        type: typeof sectionVal === 'number' ? 'Float' : (typeof sectionVal === 'boolean' ? 'Boolean' : 'String'),
        isList: false,
        isNullable: true,
        description: sectionKey
      });
    }
  }

  if (fields.length === 0) {
    return undefined;
  }

  const typeName = options?.typePrefix ? `${options.typePrefix}SiteSettings` : 'SiteSettings';
  const queryFieldName = 'siteSettings';

  return {
    queryFieldName,
    typeName,
    fields
  };
}

