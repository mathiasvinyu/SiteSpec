import { describe, it, expect } from 'vitest';
import { normalizeTaxonomies } from '../src/normalizer/taxonomies.js';

describe('normalizeTaxonomies', () => {
  it('normalizes custom and built-in taxonomies to GraphQLTaxonomyExposure', () => {
    const spec = {
      taxonomies: [
        {
          name: 'Service Category',
          slug: 'service-category',
          entities: ['service'],
          hierarchical: true
        },
        {
          name: 'Industry Tag',
          slug: 'industry-tag',
          entities: ['case-study'],
          hierarchical: false
        }
      ]
    };

    const exposures = normalizeTaxonomies(spec as any);
    expect(exposures).toHaveLength(2);

    expect(exposures[0]).toEqual({
      taxonomyKey: 'service-category',
      taxonomySlug: 'service_category',
      connectedPostTypes: ['service'],
      graphqlSingleName: 'ServiceCategory',
      graphqlPluralName: 'ServiceCategories',
      hierarchical: true
    });

    expect(exposures[1]).toEqual({
      taxonomyKey: 'industry-tag',
      taxonomySlug: 'industry_tag',
      connectedPostTypes: ['case_study'],
      graphqlSingleName: 'IndustryTag',
      graphqlPluralName: 'IndustryTags',
      hierarchical: false
    });
  });
});

