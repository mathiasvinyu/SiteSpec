import { describe, it, expect } from 'vitest';
import { ContentBlueprintValidator } from '../src/index.js';
import type { ContentModelBlueprint } from '../src/types/index.js';

describe('Semantic Referential Integrity & Leakage Rules', () => {
  const validator = new ContentBlueprintValidator();

  const baseBlueprint: ContentModelBlueprint = {
    blueprint_version: '1.0.0',
    metadata: {
      site_id: 'site-123',
      business_profile_id: 'bp-123',
      architecture_blueprint_id: 'ab-123',
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
      engine_version: '1.0.0',
    },
    status: 'draft',
    entities: [
      {
        name: 'service',
        display_name: 'Service',
        plural_name: 'Services',
        description: 'Services entity',
        is_reusable: true,
        primary_field: 'title',
        fields: [
          { key: 'title', label: 'Title', field_type: 'string', is_required: true },
          { key: 'testimonials', label: 'Testimonials', field_type: 'reference', target_entity: 'testimonial', is_required: false },
        ],
        derived_from: 'business_profile',
      },
      {
        name: 'testimonial',
        display_name: 'Testimonial',
        plural_name: 'Testimonials',
        description: 'Client quotes',
        is_reusable: true,
        primary_field: 'quote',
        fields: [
          { key: 'quote', label: 'Quote', field_type: 'text', is_required: true },
          { key: 'author', label: 'Author', field_type: 'string', is_required: true },
        ],
        derived_from: 'architecture_section',
      },
    ],
    relationships: [
      {
        relationship_id: 'rel_service_testimonial',
        name: 'Service Testimonials',
        source_entity: 'service',
        source_field: 'testimonials',
        target_entity: 'testimonial',
        cardinality: 'one_to_many',
        is_bidirectional: false,
        on_delete: 'set_null',
      },
    ],
    taxonomies: [
      {
        name: 'service_category',
        display_name: 'Service Category',
        plural_name: 'Service Categories',
        taxonomy_type: 'hierarchical',
        associated_entities: ['service'],
        predefined_terms: [],
        allow_user_terms: true,
      },
    ],
    global_settings: {
      company_profile: { legal_name: 'Corp' },
      contact_channels: { primary_email: 'info@corp.com', primary_phone: '123' },
      social_profiles: [],
      operating_locations: [],
      seo_defaults: { meta_title_template: '%s', meta_description: 'desc' },
    },
    reusable_content: [],
    review_history: [],
  };

  it('validates a correct relational model', () => {
    const result = validator.validate(baseBlueprint);
    expect(result.isValid).toBe(true);
    expect(result.errors).toHaveLength(0);
  });

  it('catches dangling relationship target entity', () => {
    const brokenBlueprint: ContentModelBlueprint = {
      ...baseBlueprint,
      relationships: [
        {
          relationship_id: 'rel_broken',
          name: 'Broken Rel',
          source_entity: 'service',
          source_field: 'testimonials',
          target_entity: 'non_existent_entity',
          cardinality: 'one_to_many',
          is_bidirectional: false,
          on_delete: 'set_null',
        },
      ],
    };

    const result = validator.validate(brokenBlueprint);
    expect(result.isValid).toBe(false);
    expect(result.errors.some((e) => e.code === 'DANGLING_RELATIONSHIP')).toBe(true);
  });

  it('catches orphan taxonomy referencing non-existent entity', () => {
    const brokenBlueprint: ContentModelBlueprint = {
      ...baseBlueprint,
      taxonomies: [
        {
          name: 'industry_tag',
          display_name: 'Industry',
          plural_name: 'Industries',
          taxonomy_type: 'flat',
          associated_entities: ['ghost_entity'],
          predefined_terms: [],
          allow_user_terms: true,
        },
      ],
    };

    const result = validator.validate(brokenBlueprint);
    expect(result.isValid).toBe(false);
    expect(result.errors.some((e) => e.code === 'ORPHAN_TAXONOMY')).toBe(true);
  });

  it('detects CMS technology leakage (e.g. acf field_ or wp_post)', () => {
    const leakyBlueprint = {
      ...baseBlueprint,
      entities: [
        {
          ...baseBlueprint.entities[0],
          description: 'Uses field_60a92b1cf9988 in WordPress',
        },
        baseBlueprint.entities[1],
      ],
    };

    const result = validator.validate(leakyBlueprint);
    expect(result.isValid).toBe(false);
    expect(result.errors.some((e) => e.code === 'LEAKAGE_DETECTED')).toBe(true);
  });
});

