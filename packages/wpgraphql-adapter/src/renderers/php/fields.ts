import type { GraphQLFieldGroupExposure, GraphQLFieldDefinition } from '../../types/ir.js';
import { toPascalCase } from '../../utils/naming.js';

function renderSubObjectTypes(fields: GraphQLFieldDefinition[]): string[] {
  const code: string[] = [];
  for (const field of fields) {
    if (field.subFields && field.subFields.length > 0) {
      // First recurse into any deeper children
      code.push(...renderSubObjectTypes(field.subFields));

      const typeName = field.type.toString();
      const fieldEntries = field.subFields
        .map(
          (sf) => `            '${sf.fieldName}' => [
                'type' => '${sf.isList ? `[' . '${sf.type}' . ']` : sf.type}',
                'description' => '${(sf.description || '').replace(/'/g, "\\'")}',
            ],`
        )
        .join('\n');

      code.push(`    register_graphql_object_type('${typeName}', [
        'description' => 'Sub-record for ${field.fieldName}',
        'fields' => [
${fieldEntries}
        ],
    ]);`);
    }
  }
  return code;
}

export function renderFieldExposureHooks(groups: GraphQLFieldGroupExposure[]): string {
  if (groups.length === 0) {
    return '';
  }

  const registrations: string[] = [];

  for (const group of groups) {
    const parentType = toPascalCase(group.targetPostType);
    const typeName = group.graphqlTypeName || `${parentType}Details`;

    // 1. Sub object types for compound fields (repeaters / groups)
    registrations.push(...renderSubObjectTypes(group.fields));

    // 2. Field Group Container Type
    const fieldDefinitions = group.fields
      .map(
        (f) => `            '${f.fieldName}' => [
                'type' => '${f.isList ? `[' . '${f.type}' . ']` : f.type}',
                'description' => '${(f.description || '').replace(/'/g, "\\'")}',
                'resolve' => function ($root) {
                    if (is_array($root) && isset($root['${f.name}'])) {
                        return $root['${f.name}'];
                    }
                    if (is_object($root) && isset($root->${f.name})) {
                        return $root->${f.name};
                    }
                    $postId = is_object($root) && isset($root->ID) ? $root->ID : (is_array($root) ? ($root['ID'] ?? 0) : 0);
                    return function_exists('get_field') ? get_field('${f.name}', $postId) : get_post_meta($postId, '${f.name}', true);
                },
            ],`
      )
      .join('\n');

    registrations.push(`    register_graphql_object_type('${typeName}', [
        'description' => 'Custom fields for ${parentType}',
        'fields' => [
${fieldDefinitions}
        ],
    ]);`);

    // 3. Register field on the parent post type
    registrations.push(`    register_graphql_field('${parentType}', '${group.graphqlFieldName}', [
        'type' => '${typeName}',
        'description' => 'Access structured details for ${parentType}',
        'resolve' => function ($post) {
            return $post;
        },
    ]);`);
  }

  return `/**
 * Register ACF Field Groups & Custom Fields with WPGraphQL
 */
add_action('graphql_register_types', function () {
${registrations.join('\n\n')}
});
`;
}

