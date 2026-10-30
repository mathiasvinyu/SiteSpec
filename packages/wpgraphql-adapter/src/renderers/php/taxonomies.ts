import type { GraphQLTaxonomyExposure } from '../../types/ir.js';

export function renderTaxonomyExposureHooks(taxonomies: GraphQLTaxonomyExposure[]): string {
  if (taxonomies.length === 0) {
    return '';
  }

  const cases = taxonomies
    .map(
      (t) => `        case '${t.taxonomySlug}':
            $args['show_in_graphql'] = true;
            $args['graphql_single_name'] = '${t.graphqlSingleName}';
            $args['graphql_plural_name'] = '${t.graphqlPluralName}';
            break;`
    )
    .join('\n');

  return `/**
 * Expose Taxonomies to WPGraphQL
 */
add_filter('register_taxonomy_args', function ($args, $taxonomy) {
    switch ($taxonomy) {
${cases}
    }
    return $args;
}, 10, 2);
`;
}

