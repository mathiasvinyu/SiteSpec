import { describe, it, expect } from 'vitest';
import { normalizeFieldGroups } from '../src/normalizer/fields.js';

describe('normalizeFieldGroups', () => {
  it('maps scalar, media, compound group, and repeater fields to GraphQL', () => {
    const spec = {
      entities: [
        {
          name: 'Service',
          slug: 'service',
          fields: [
            { name: 'headline', type: 'text', required: true },
            { name: 'price', type: 'number' },
            { name: 'featured_image', type: 'image' },
            {
              name: 'specs',
              type: 'group',
              fields: [
                { name: 'warranty', type: 'text' }
              ]
            },
            {
              name: 'faq',
              type: 'repeater',
              fields: [
                { name: 'question', type: 'text' },
                { name: 'answer', type: 'richText' }
              ]
            }
          ]
        }
      ]
    };

    const groups = normalizeFieldGroups(spec as any);
    expect(groups).toHaveLength(1);
    expect(groups[0].targetPostType).toBe('service');
    expect(groups[0].graphqlFieldName).toBe('serviceDetails');

    const fields = groups[0].fields;
    expect(fields).toHaveLength(5);

    expect(fields[0]).toMatchObject({
      name: 'headline',
      fieldName: 'headline',
      type: 'String',
      isNullable: false
    });

    expect(fields[1]).toMatchObject({
      name: 'price',
      fieldName: 'price',
      type: 'Float',
      isNullable: true
    });

    expect(fields[2]).toMatchObject({
      name: 'featured_image',
      fieldName: 'featuredImage',
      type: 'MediaItem'
    });

    expect(fields[3]).toMatchObject({
      name: 'specs',
      fieldName: 'specs',
      type: 'ServiceSpecsRecord',
      isList: false
    });
    expect(fields[3].subFields).toHaveLength(1);

    expect(fields[4]).toMatchObject({
      name: 'faq',
      fieldName: 'faq',
      type: 'ServiceFaqItem',
      isList: true
    });
    expect(fields[4].subFields).toHaveLength(2);
  });
});

