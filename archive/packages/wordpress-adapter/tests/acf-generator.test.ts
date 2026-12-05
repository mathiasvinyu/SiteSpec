import { describe, it, expect } from 'vitest';
import { ACFFieldGroupGenerator } from '../src/generators/acf-generator.js';

describe('ACF Field Group Generator', () => {
  it('generates ACF JSON and PHP definitions matching canonical field types', () => {
    const entity = {
      name: 'Case Study',
      slug: 'case-study',
      fields: [
        { name: 'client_name', type: 'string', required: true },
        { name: 'executive_summary', type: 'markdown' },
        { name: 'hero_image', type: 'image' },
        { name: 'annual_revenue', type: 'number' }
      ]
    };

    const result = ACFFieldGroupGenerator.generate(entity, 'sitespec_case_study');
    expect(result.key).toBe('group_case_study');
    expect(result.locationPostType).toBe('sitespec_case_study');

    const json = result.jsonDefinition as any;
    expect(json.fields.length).toBe(4);
    expect(json.fields[0].type).toBe('text');
    expect(json.fields[1].type).toBe('wysiwyg');
    expect(json.fields[2].type).toBe('image');
    expect(json.fields[3].type).toBe('number');
    expect(result.phpCode).toContain('acf_add_local_field_group');
  });
});

