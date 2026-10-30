import { describe, it, expect } from 'vitest';
import { generateACF } from '../../src/index.js';

describe('User Story 4: Entity Relationship Fields', () => {
  it('compiles single and multi relationships to post_object and relationship fields', async () => {
    const spec = {
      content: {
        entities: [
          {
            name: 'service',
            label: 'Service',
            fields: [
              {
                name: 'lead_specialist',
                type: 'relationship',
                label: 'Lead Specialist',
                target: 'team_member',
                cardinality: 'one',
                required: true,
              },
              {
                name: 'testimonials',
                type: 'relationship',
                label: 'Client Testimonials',
                target: 'testimonial',
                cardinality: 'many',
                max: 5,
              },
            ],
          },
        ],
      },
    };

    const result = await generateACF(spec as any);
    expect(result.success).toBe(true);

    const group = result.fieldGroups[0];
    const fieldMap = new Map(group.fields.map((f) => [f.name, f]));

    const lead = fieldMap.get('lead_specialist');
    expect(lead).toMatchObject({
      key: 'field_service_lead_specialist',
      type: 'post_object',
      label: 'Lead Specialist',
      post_type: ['team_member'],
      multiple: 0,
      required: 1,
      return_format: 'id',
    });

    const testimonials = fieldMap.get('testimonials');
    expect(testimonials).toMatchObject({
      key: 'field_service_testimonials',
      type: 'relationship',
      label: 'Client Testimonials',
      post_type: ['testimonial'],
      multiple: 1,
      max: 5,
      return_format: 'id',
    });
  });
});

