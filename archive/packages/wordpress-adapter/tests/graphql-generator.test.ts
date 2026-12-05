import { describe, it, expect } from 'vitest';
import { WPGraphQLGenerator } from '../src/generators/graphql-generator.js';

describe('WPGraphQL Generator', () => {
  it('generates query documents and fragments for an entity', () => {
    const fields = [
      { name: 'clientName', type: 'string' },
      { name: 'summary', type: 'string' }
    ];

    const result = WPGraphQLGenerator.generate('sitespec_case_study', 'CaseStudy', 'CaseStudies', fields);
    expect(result.queryName).toBe('GetCaseStudies');
    expect(result.queryDocument).toContain('caseStudies(first: $first');
    expect(result.queryDocument).toContain('...CaseStudyFields');
    expect(result.fragmentDocument).toContain('fragment CaseStudyFields on CaseStudy');
    expect(result.fragmentDocument).toContain('clientName');
  });
});

