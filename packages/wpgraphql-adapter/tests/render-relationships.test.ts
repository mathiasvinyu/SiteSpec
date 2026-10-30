import { describe, it, expect } from 'vitest';
import { renderRelationshipHooks } from '../src/renderers/php/relationships.js';
import type { GraphQLRelationshipExposure } from '../src/types/ir.js';

describe('renderRelationshipHooks', () => {
  it('renders register_graphql_field with post resolver for relationships', () => {
    const relationships: GraphQLRelationshipExposure[] = [
      {
        sourceEntity: 'service',
        sourcePostType: 'service',
        sourceType: 'Service',
        fieldName: 'testimonials',
        targetEntity: 'testimonial',
        targetType: 'Testimonial',
        cardinality: 'one-to-many',
        storageType: 'acf_relationship',
        storageKey: 'testimonials'
      }
    ];

    const php = renderRelationshipHooks(relationships);
    expect(php).toContain("register_graphql_field('Service', 'testimonials'");
    expect(php).toContain("'type' => ['list_of' => 'Testimonial']");
    expect(php).toContain("get_post($targetId)");
  });
});
