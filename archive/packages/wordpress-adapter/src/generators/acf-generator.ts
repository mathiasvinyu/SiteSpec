import { ContractMapper } from '@sitespec/adapter-framework';

export interface ACFFieldGroupConfig {
  key: string;
  title: string;
  locationPostType: string;
  jsonDefinition: Record<string, unknown>;
  phpCode: string;
}

export class ACFFieldGroupGenerator {
  public static generate(entity: any, postTypeKey: string): ACFFieldGroupConfig {
    const rawKey = entity.slug || entity.id || entity.name || 'field_group';
    const groupKey = `group_${rawKey}`.toLowerCase().replace(/[^a-z0-9_]/g, '_');
    const title = `${entity.name || rawKey} Fields`;

    const fields = (entity.fields || []).map((f: any, idx: number) => {
      const fieldType = ContractMapper.mapToWordPress(f.type || 'text');
      const fieldName = f.name || f.id || `field_${idx}`;
      return {
        key: `field_${groupKey}_${fieldName}`,
        label: f.label || fieldName,
        name: fieldName,
        type: fieldType,
        required: Boolean(f.required),
        show_in_graphql: 1
      };
    });

    const jsonDefinition = {
      key: groupKey,
      title,
      fields,
      location: [
        [
          {
            param: 'post_type',
            operator: '==',
            value: postTypeKey
          }
        ]
      ],
      show_in_graphql: 1,
      graphql_field_name: rawKey
    };

    const phpCode = `<?php
/**
 * ACF Field Group: ${title}
 */
add_action('acf/init', function() {
    if (function_exists('acf_add_local_field_group')) {
        acf_add_local_field_group(${JSON.stringify(jsonDefinition, null, 4)});
    }
});
`;

    return {
      key: groupKey,
      title,
      locationPostType: postTypeKey,
      jsonDefinition,
      phpCode
    };
  }
}

