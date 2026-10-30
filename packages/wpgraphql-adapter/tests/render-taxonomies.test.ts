import { describe, it, expect } from 'vitest';
import { renderTaxonomyExposureHooks } from '../src/renderers/php/taxonomies.js';
import type { GraphQLTaxonomyExposure } from '../src/types/ir.js';

describe('renderTaxonomyExposureHooks', () => {
  it('renders register_taxonomy_args filter hooks for WPGraphQL', () => {
    const taxonomies: GraphQLTaxonomyExposure[] = [
      {
        taxonomyKey: 'service-category',
        taxonomySlug: 'service_category',
        connectedPostTypes: ['service'],
        graphqlSingleName: 'ServiceCategory',
        graphqlPluralName: 'ServiceCategories',
        hierarchical: true
      }
    ];

    const php = renderTaxonomyExposureHooks(taxonomies);
    expect(php).toContain("add_filter('register_taxonomy_args', function ($args, $taxonomy) {");
    expect(php).toContain("case 'service_category':");
    expect(php).toContain("$args['show_in_graphql'] = true;");
    expect(php).toContain("$args['graphql_single_name'] = 'ServiceCategory';");
    expect(php).toContain("$args['graphql_plural_name'] = 'ServiceCategories';");
  });
});

