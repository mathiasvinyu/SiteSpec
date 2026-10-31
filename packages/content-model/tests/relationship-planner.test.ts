import { describe, it, expect } from 'vitest';
import { RelationshipPlanner } from '../src/engines/relationship-planner.js';
import type { ContentEntity } from '@sitespec/content-blueprint';

describe('RelationshipPlanner', () => {
  const planner = new RelationshipPlanner();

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
      name: 'team_member',
      display_name: 'Team Member',
      plural_name: 'Team Members',
      description: 'Staff',
      is_reusable: true,
      primary_field: 'name',
      fields: [{ key: 'name', label: 'Name', field_type: 'string', is_required: true }],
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

  it('plans relationships between services, team members, and testimonials', () => {
    const relationships = planner.planRelationships(entities);
    expect(relationships.length).toBeGreaterThanOrEqual(2);

    const relNames = relationships.map((r) => r.name);
    expect(relNames).toContain('Service Team Leads');
    expect(relNames).toContain('Service Testimonials');
  });
});

