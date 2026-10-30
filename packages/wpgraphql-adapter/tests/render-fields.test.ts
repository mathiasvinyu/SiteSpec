import { describe, it, expect } from 'vitest';
import { renderFieldExposureHooks } from '../src/renderers/php/fields.js';
import type { GraphQLFieldGroupExposure } from '../src/types/ir.js';

describe('renderFieldExposureHooks', () => {
  it('renders register_graphql_object_type and register_graphql_field hooks', () => {
    const groups: GraphQLFieldGroupExposure[] = [
      {
        targetPostType: 'service',
        title: 'Service Fields',
        graphqlFieldName: 'serviceDetails',
        graphqlTypeName: 'ServiceDetails',
        fields: [
          {
            name: 'headline',
            fieldName: 'headline',
            type: 'String',
            isList: false,
            isNullable: false
          }
        ]
      }
    ];

    const php = renderFieldExposureHooks(groups);
    expect(php).toContain("add_action('graphql_register_types', function () {");
    expect(php).toContain("register_graphql_object_type('ServiceDetails'");
    expect(php).toContain("'headline' => [");
    expect(php).toContain("'type' => 'String'");
    expect(php).toContain("register_graphql_field('Service', 'serviceDetails'");
  });
});

