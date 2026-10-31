import { describe, it, expect } from 'vitest';
import { ContentBlueprintValidator } from '../src/index.js';
import type { ContentModelBlueprint } from '../src/types/index.js';

describe('ContentModelBlueprint Schema & Syntactic Validation', () => {
  const validator = new ContentBlueprintValidator();

  const validBlueprint: ContentModelBlueprint = {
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
        description: 'Core offerings provided by the company',
        is_reusable: true,
        primary_field: 'title',
        fields: [
          {
            key: 'title',
            label: 'Title',
            field_type: 'string',
            is_required: true,
          },
          {
            key: 'summary',
            label: 'Summary',
            field_type: 'text',
            is_required: false,
          },
        ],
        derived_from: 'business_profile',
      },
    ],
    relationships: [],
    taxonomies: [],
    global_settings: {
      company_profile: {
        legal_name: 'Acme Legal LLC',
      },
      contact_channels: {
        primary_email: 'hello@acme.com',
        primary_phone: '+1-555-0100',
      },
      social_profiles: [],
      operating_locations: [],
      seo_defaults: {
        meta_title_template: '%s | Acme Legal',
        meta_description: 'Top legal counsel for modern business.',
      },
    },
    reusable_content: [],
    review_history: [],
  };

  it('passes valid blueprint', () => {
    const result = validator.validate(validBlueprint);
    expect(result.isValid).toBe(true);
    expect(result.errors).toHaveLength(0);
  });

  it('fails on invalid entity name (not snake_case)', () => {
    const invalidBlueprint = {
      ...validBlueprint,
      entities: [
        {
          ...validBlueprint.entities[0],
          name: 'Invalid-Entity-Name!',
        },
      ],
    };
    const result = validator.validate(invalidBlueprint);
    expect(result.isValid).toBe(false);
    expect(result.errors.some((e) => e.path.includes('entities.0.name'))).toBe(true);
  });

  it('fails on missing required primary_field in entity fields', () => {
    const invalidBlueprint = {
      ...validBlueprint,
      entities: [
        {
          ...validBlueprint.entities[0],
          primary_field: 'non_existent_field',
        },
      ],
    };
    const result = validator.validate(invalidBlueprint);
    expect(result.isValid).toBe(false);
    expect(result.errors.some((e) => e.code === 'INVALID_FIELD')).toBe(true);
  });
});

