import { describe, it, expect } from 'vitest';
import { generateACF } from '../../src/index.js';

describe('User Story 5: Golden Schema Tests', () => {
  it('compiles full Veridian Peak Advisory schema into valid ACF Field Groups', async () => {
    const consultingSpec = {
      meta: {
        siteSpecVersion: '1.0.0',
        title: 'Veridian Peak Advisory',
      },
      content: {
        entities: [
          {
            name: 'service',
            label: 'Service',
            fields: [
              { name: 'headline', type: 'text', label: 'Headline', required: true },
              { name: 'summary', type: 'textarea', label: 'Summary' },
              { name: 'icon', type: 'image', label: 'Service Icon', required: true },
              {
                name: 'deliverables',
                type: 'repeater',
                label: 'Deliverables',
                fields: [
                  { name: 'item_title', type: 'text', label: 'Item Title' },
                  { name: 'description', type: 'textarea', label: 'Description' },
                ],
              },
              {
                name: 'case_studies',
                type: 'relationship',
                label: 'Related Case Studies',
                target: 'case_study',
                cardinality: 'many',
              },
            ],
          },
          {
            name: 'case_study',
            label: 'Case Study',
            fields: [
              { name: 'client_name', type: 'text', label: 'Client Name', required: true },
              { name: 'challenge', type: 'richText', label: 'The Challenge' },
              { name: 'solution', type: 'richText', label: 'The Solution' },
              {
                name: 'metrics',
                type: 'group',
                label: 'Key Results',
                fields: [
                  { name: 'roi_percentage', type: 'number', label: 'ROI %' },
                  { name: 'time_saved_hours', type: 'number', label: 'Hours Saved' },
                ],
              },
            ],
          },
        ],
      },
    };

    const result = await generateACF(consultingSpec as any, { format: 'both' });

    expect(result.success).toBe(true);
    expect(result.fieldGroups).toHaveLength(2);

    const groupKeys = result.fieldGroups.map((g) => g.key);
    expect(groupKeys).toContain('group_sitespec_service');
    expect(groupKeys).toContain('group_sitespec_case_study');

    // 2 JSON files + 1 PHP file
    expect(result.files).toHaveLength(3);
    const jsonPaths = result.files.filter((f) => f.format === 'json').map((f) => f.path);
    expect(jsonPaths).toContain('acf-json/group_sitespec_service.json');
    expect(jsonPaths).toContain('acf-json/group_sitespec_case_study.json');

    const phpFile = result.files.find((f) => f.format === 'php');
    expect(phpFile?.path).toBe('includes/acf-fields.php');
    expect(phpFile?.content).toContain("'group_sitespec_service'");
    expect(phpFile?.content).toContain("'group_sitespec_case_study'");
  });
});

