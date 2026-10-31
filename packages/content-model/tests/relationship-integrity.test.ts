import { describe, it, expect } from 'vitest';
import { RelationshipInjector } from '../src/engines/relationship-injector.js';
import type { ContentEntity, ContentRelationship } from '@sitespec/content-blueprint';

describe('RelationshipInjector', () => {
  const injector = new RelationshipInjector();

  const entities: ContentEntity[] = [
    {
      name: 'service',
      display_name: 'Service',
      plural_name: 'Services',
      description: 'Services',
      is_reusable: true,
      primary_field: 'title',
      fields: [{ key: 'title', label: 'Title', field_type: 'string', is_required: true }],
      derived_from: 'business_profile',
    },
    {
      name: 'testimonial',
      display_name: 'Testimonial',
      plural_name: 'Testimonials',
      description: 'Quotes',
      is_reusable: true,
      primary_field: 'author',
      fields: [{ key: 'author', label: 'Author', field_type: 'string', is_required: true }],
      derived_from: 'business_profile',
    },
  ];

  const relationships: ContentRelationship[] = [
    {
      relationship_id: 'rel_service_testimonial_1',
      name: 'Service Testimonials',
      source_entity: 'service',
      source_field: 'testimonials',
      target_entity: 'testimonial',
      inverse_field: 'related_service',
      cardinality: 'one_to_many',
      is_bidirectional: true,
      on_delete: 'set_null',
    },
  ];

  it('injects reference fields into source and target entities', () => {
    const updated = injector.injectFields(entities, relationships);
    const service = updated.find((e) => e.name === 'service')!;
    const testimonial = updated.find((e) => e.name === 'testimonial')!;

    expect(service.fields.some((f) => f.key === 'testimonials' && f.target_entity === 'testimonial')).toBe(true);
    expect(testimonial.fields.some((f) => f.key === 'related_service' && f.target_entity === 'service')).toBe(true);
  });
});

