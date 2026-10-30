import type { GraphQLEntityExposure } from '../../types/ir.js';

export function renderPostTypeExposureHooks(entities: GraphQLEntityExposure[]): string {
  if (entities.length === 0) {
    return '';
  }

  const cases = entities
    .map(
      (e) => `        case '${e.postType}':
            $args['show_in_graphql'] = true;
            $args['graphql_single_name'] = '${e.graphqlSingleName}';
            $args['graphql_plural_name'] = '${e.graphqlPluralName}';
            ${e.description ? `$args['description'] = '${e.description.replace(/'/g, "\\'")}';` : ''}
            break;`
    )
    .join('\n');

  return `/**
 * Expose Custom Post Types to WPGraphQL
 */
add_filter('register_post_type_args', function ($args, $post_type) {
    switch ($post_type) {
${cases}
    }
    return $args;
}, 10, 2);
`;
}

