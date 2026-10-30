import { describe, it, expect } from 'vitest';
import { normalizeEntities } from '../src/normalizer/entities.js';

describe('normalizeEntities', () => {
  it('normalizes SiteSpec entities to GraphQLEntityExposure definitions', () => {
    const spec = {
      entities: [
        {
          name: 'Service',
          slug: 'service',
          description: 'Company offerings',
          hierarchical: false
        },
        {
          name: 'Case Study',
          slug: 'case-study',
          description: 'Client work portfolio',
          hierarchical: false
        }
      ]
    };

    const exposures = normalizeEntities(spec as any);
    expect(exposures).toHaveLength(2);

    expect(exposures[0]).toEqual({
      entityKey: 'service',
      postType: 'service',
      graphqlSingleName: 'Service',
      graphqlPluralName: 'Services',
      description: 'Company offerings',
      hierarchical: false,
      rootQuerySingle: 'service',
      rootQueryPlural: 'services'
    });

    expect(exposures[1]).toEqual({
      entityKey: 'case-study',
      postType: 'case_study',
      graphqlSingleName: 'CaseStudy',
      graphqlPluralName: 'CaseStudies',
      description: 'Client work portfolio',
      hierarchical: false,
      rootQuerySingle: 'caseStudy',
      rootQueryPlural: 'caseStudies'
    });
  });

  it('handles custom type prefixing', () => {
    const spec = {
      entities: [{ slug: 'post' }]
    };
    const exposures = normalizeEntities(spec as any, { typePrefix: 'Site' });
    expect(exposures[0].graphqlSingleName).toBe('SitePost');
    expect(exposures[0].graphqlPluralName).toBe('SitePosts');
  });
});

