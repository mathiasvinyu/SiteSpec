import { describe, it, expect } from 'vitest';
import { TaxonomyPlanner } from '../src/engines/taxonomy-planner.js';
import { TaxonomyInjector } from '../src/engines/taxonomy-injector.js';
import type { ContentEntity } from '@sitespec/content-blueprint';

describe('TaxonomyPlanner and Injector', () => {
  const planner = new TaxonomyPlanner();
  const injector = new TaxonomyInjector();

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
      name: 'case_study',
      display_name: 'Case Study',
      plural_name: 'Case Studies',
      description: 'Projects',
      is_reusable: true,
      primary_field: 'title',
      fields: [{ key: 'title', label: 'Title', field_type: 'string', is_required: true }],
      derived_from: 'architecture_page',
    },
  ];

  it('plans taxonomies for services and case studies', () => {
    const taxonomies = planner.planTaxonomies(entities);
    expect(taxonomies.length).toBe(2);

    const names = taxonomies.map((t) => t.name);
    expect(names).toContain('service_category');
    expect(names).toContain('industry_vertical');

    const updated = injector.injectTaxonomyFields(entities, taxonomies);
    const service = updated.find((e) => e.name === 'service')!;
    expect(service.fields.some((f) => f.key === 'service_category' && f.target_taxonomy === 'service_category')).toBe(true);
  });
});

