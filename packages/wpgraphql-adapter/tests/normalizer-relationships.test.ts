import { describe, it, expect } from 'vitest';
import { normalizeRelationships } from '../src/normalizer/relationships.js';

describe('normalizeRelationships', () => {
  it('normalizes single and multi entity references to GraphQLRelationshipExposure', () => {
    const spec = {
      entities: [
        {
          slug: 'team-member',
          name: 'Team Member',
          fields: [
            {
              name: 'primary_service',
              type: 'relationship',
              target: 'service',
              cardinality: 'one-to-one'
            }
          ]
        },
        {
          slug: 'service',
          name: 'Service',
          fields: [
            {
              name: 'testimonials',
              type: 'relationship',
              target: 'testimonial',
              cardinality: 'one-to-many'
            }
          ]
        }
      ]
    };

    const relationships = normalizeRelationships(spec as any);
    expect(relationships).toHaveLength(2);

    expect(relationships[0]).toEqual({
      sourceEntity: 'team-member',
      sourcePostType: 'team_member',
      sourceType: 'TeamMember',
      fieldName: 'primaryService',
      targetEntity: 'service',
      targetType: 'Service',
      cardinality: 'one-to-one',
      storageType: 'acf_relationship',
      storageKey: 'primary_service'
    });

    expect(relationships[1]).toEqual({
      sourceEntity: 'service',
      sourcePostType: 'service',
      sourceType: 'Service',
      fieldName: 'testimonials',
      targetEntity: 'testimonial',
      targetType: 'Testimonial',
      cardinality: 'one-to-many',
      storageType: 'acf_relationship',
      storageKey: 'testimonials'
    });
  });
});

