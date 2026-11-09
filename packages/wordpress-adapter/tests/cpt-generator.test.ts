import { describe, it, expect } from 'vitest';
import { WordPressCPTGenerator } from '../src/generators/cpt-generator.js';

describe('WordPress CPT Generator', () => {
  it('generates valid CPT registration and WPGraphQL single/plural names', () => {
    const entity = {
      name: 'Advisory Service',
      slug: 'advisory-service',
      pluralName: 'Advisory Services'
    };

    const result = WordPressCPTGenerator.generate(entity, 'sitespec_');
    expect(result.key).toBe('sitespec_advisory_se');
    expect(result.showInGraphql).toBe(true);
    expect(result.graphqlSingleName).toBe('AdvisoryService');
    expect(result.graphqlPluralName).toBe('AdvisoryServices');
    expect(result.phpCode).toContain("register_post_type('sitespec_advisory_se'");
    expect(result.phpCode).toContain("'show_in_graphql' => true");
  });
});

