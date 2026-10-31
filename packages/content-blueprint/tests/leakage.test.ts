import { describe, it, expect } from 'vitest';
import { validateTechnologyLeakage } from '../src/validation/rules/leakage-rules.js';
import type { ContentModelBlueprint } from '../src/types/index.js';

describe('Technology Leakage Prevention Suite', () => {
  const cleanBlueprint: ContentModelBlueprint = {
    blueprint_version: '1.0.0',
    metadata: {
      site_id: 'clean_site',
      business_profile_id: 'bp_clean',
      architecture_blueprint_id: 'ab_clean',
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
        description: 'Clean abstract business service',
        is_reusable: true,
        primary_field: 'title',
        fields: [
          { key: 'title', label: 'Title', field_type: 'string', is_required: true },
        ],
        derived_from: 'business_profile',
      },
    ],
    relationships: [],
    taxonomies: [],
    global_settings: {
      company_profile: { legal_name: 'Abstract Corp' },
      contact_channels: { primary_email: 'info@abstract.com', primary_phone: '123' },
      social_profiles: [],
      operating_locations: [],
      seo_defaults: { meta_title_template: '%s', meta_description: 'desc' },
    },
    reusable_content: [],
    review_history: [],
  };

  it('passes on clean canonical blueprint', () => {
    const errors = validateTechnologyLeakage(cleanBlueprint);
    expect(errors).toHaveLength(0);
  });

  it('fails if WordPress post_type is mentioned', () => {
    const leaky = {
      ...cleanBlueprint,
      entities: [
        {
          ...cleanBlueprint.entities[0],
          description: 'This is a custom post_type',
        },
      ],
    };
    const errors = validateTechnologyLeakage(leaky as any);
    expect(errors.length).toBeGreaterThan(0);
  });

  it('fails if ACF field keys are mentioned', () => {
    const leaky = {
      ...cleanBlueprint,
      entities: [
        {
          ...cleanBlueprint.entities[0],
          description: 'Maps to field_60a92b1cf9988 in ACF',
        },
      ],
    };
    const errors = validateTechnologyLeakage(leaky as any);
    expect(errors.length).toBeGreaterThan(0);
  });

  it('fails if GraphQL is mentioned', () => {
    const leaky = {
      ...cleanBlueprint,
      entities: [
        {
          ...cleanBlueprint.entities[0],
          description: 'Queried via GraphQL',
        },
      ],
    };
    const errors = validateTechnologyLeakage(leaky as any);
    expect(errors.length).toBeGreaterThan(0);
  });

  it('fails if Astro is mentioned', () => {
    const leaky = {
      ...cleanBlueprint,
      entities: [
        {
          ...cleanBlueprint.entities[0],
          description: 'Rendered by Astro components',
        },
      ],
    };
    const errors = validateTechnologyLeakage(leaky as any);
    expect(errors.length).toBeGreaterThan(0);
  });
});

