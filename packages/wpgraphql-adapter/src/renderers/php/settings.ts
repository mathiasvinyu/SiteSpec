import type { GraphQLSettingsExposure } from '../../types/ir.js';

export function renderSettingsHooks(settings?: GraphQLSettingsExposure): string {
  if (!settings || settings.fields.length === 0) {
    return '';
  }

  const fieldDefinitions = settings.fields
    .map(
      (f) => `            '${f.fieldName}' => [
                'type' => '${f.type}',
                'description' => '${(f.description || '').replace(/'/g, "\\'")}',
                'resolve' => function () {
                    return get_option('${f.name}', null);
                },
            ],`
    )
    .join('\n');

  return `/**
 * Register Global Settings Type & Root Query with WPGraphQL
 */
add_action('graphql_register_types', function () {
    register_graphql_object_type('${settings.typeName}', [
        'description' => 'Site-wide configuration and global settings',
        'fields' => [
${fieldDefinitions}
        ],
    ]);

    register_graphql_field('RootQuery', '${settings.queryFieldName}', [
        'type' => '${settings.typeName}',
        'description' => 'Global site settings and business details',
        'resolve' => function () {
            return [];
        },
    ]);
});
`;
}

