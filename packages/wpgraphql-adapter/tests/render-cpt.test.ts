import { describe, it, expect } from 'vitest';
import { renderPostTypeExposureHooks } from '../src/renderers/php/post-types.js';
import type { GraphQLEntityExposure } from '../src/types/ir.js';

describe('renderPostTypeExposureHooks', () => {
  it('renders register_post_type_args filter hooks with show_in_graphql arguments', () => {
    const exposures: GraphQLEntityExposure[] = [
      {
        entityKey: 'service',
        postType: 'service',
        graphqlSingleName: 'Service',
        graphqlPluralName: 'Services',
        hierarchical: false,
        rootQuerySingle: 'service',
        rootQueryPlural: 'services'
      }
    ];

    const php = renderPostTypeExposureHooks(exposures);
    expect(php).toContain("add_filter('register_post_type_args', function ($args, $post_type) {");
    expect(php).toContain("case 'service':");
    expect(php).toContain("$args['show_in_graphql'] = true;");
    expect(php).toContain("$args['graphql_single_name'] = 'Service';");
    expect(php).toContain("$args['graphql_plural_name'] = 'Services';");
  });
});
