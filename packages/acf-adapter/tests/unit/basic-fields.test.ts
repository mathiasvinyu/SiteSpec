import { describe, it, expect } from 'vitest';
import { generateACF } from '../../src/index.js';
import { sampleBasicSpec } from '../fixtures/sample-specs.js';

describe('User Story 1: Basic Scalar and Media Field Generation', () => {
  it('compiles SiteSpec basic scalar and media fields to ACF JSON format', async () => {
    const result = await generateACF(sampleBasicSpec as any, { format: 'json' });

    expect(result.success).toBe(true);
    expect(result.fieldGroups).toHaveLength(1);

    const group = result.fieldGroups[0];
    expect(group.key).toBe('group_sitespec_service');
    expect(group.title).toBe('Service Fields');
    expect(group.location[0][0]).toEqual({
      param: 'post_type',
      operator: '==',
      value: 'service',
    });

    const fieldMap = new Map(group.fields.map((f) => [f.name, f]));

    // text
    expect(fieldMap.get('title')).toMatchObject({
      key: 'field_service_title',
      type: 'text',
      label: 'Service Title',
      instructions: 'The primary headline of the service',
      required: 1,
      maxlength: 100,
    });

    // textarea
    expect(fieldMap.get('summary')).toMatchObject({
      key: 'field_service_summary',
      type: 'textarea',
      label: 'Summary',
      required: 0,
    });

    // richText -> wysiwyg
    expect(fieldMap.get('content')).toMatchObject({
      key: 'field_service_content',
      type: 'wysiwyg',
      label: 'Detailed Content',
      required: 1,
    });

    // number
    expect(fieldMap.get('order')).toMatchObject({
      key: 'field_service_order',
      type: 'number',
      label: 'Display Order',
      required: 0,
    });

    // boolean -> true_false
    expect(fieldMap.get('featured')).toMatchObject({
      key: 'field_service_featured',
      type: 'true_false',
      label: 'Is Featured',
      ui: 1,
    });

    // select
    expect(fieldMap.get('status')).toMatchObject({
      key: 'field_service_status',
      type: 'select',
      label: 'Service Status',
      required: 1,
      choices: {
        active: 'Active',
        draft: 'Draft',
        archived: 'Archived',
      },
    });

    // date -> date_picker
    expect(fieldMap.get('launch_date')).toMatchObject({
      key: 'field_service_launch_date',
      type: 'date_picker',
      label: 'Launch Date',
    });

    // url
    expect(fieldMap.get('website_url')).toMatchObject({
      key: 'field_service_website_url',
      type: 'url',
      label: 'External Link',
    });

    // email
    expect(fieldMap.get('contact_email')).toMatchObject({
      key: 'field_service_contact_email',
      type: 'email',
      label: 'Inquiry Email',
    });

    // image
    expect(fieldMap.get('hero_image')).toMatchObject({
      key: 'field_service_hero_image',
      type: 'image',
      label: 'Hero Image',
      return_format: 'array',
    });

    // gallery
    expect(fieldMap.get('portfolio_gallery')).toMatchObject({
      key: 'field_service_portfolio_gallery',
      type: 'gallery',
      label: 'Portfolio Gallery',
      return_format: 'array',
    });

    // file
    expect(fieldMap.get('brochure_file')).toMatchObject({
      key: 'field_service_brochure_file',
      type: 'file',
      label: 'Brochure PDF',
      return_format: 'array',
    });

    // Rendered files check
    expect(result.files).toHaveLength(1);
    expect(result.files[0].path).toBe('acf-json/group_sitespec_service.json');
    const parsedFile = JSON.parse(result.files[0].content);
    expect(parsedFile.key).toBe('group_sitespec_service');
  });
});

