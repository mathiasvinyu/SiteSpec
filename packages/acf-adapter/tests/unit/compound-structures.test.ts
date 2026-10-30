import { describe, it, expect } from 'vitest';
import { generateACF } from '../../src/index.js';
import { normalizeCompoundField } from '../../src/normalizer/compound.js';

describe('User Story 3: Compound Structures (Groups & Repeaters)', () => {
  it('compiles group and repeater fields with nested sub-fields up to depth 2', async () => {
    const spec = {
      content: {
        entities: [
          {
            name: 'company',
            label: 'Company',
            fields: [
              {
                name: 'headquarters',
                type: 'group',
                label: 'Headquarters Address',
                fields: [
                  { name: 'street', type: 'text', label: 'Street Address', required: true },
                  { name: 'city', type: 'text', label: 'City', required: true },
                  { name: 'country', type: 'text', label: 'Country', required: true },
                ],
              },
              {
                name: 'locations',
                type: 'repeater',
                label: 'Branch Locations',
                min: 1,
                max: 10,
                fields: [
                  { name: 'branch_name', type: 'text', label: 'Branch Name', required: true },
                  { name: 'phone', type: 'text', label: 'Phone Number', required: false },
                ],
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

    const hq = fieldMap.get('headquarters');
    expect(hq?.type).toBe('group');
    expect(hq?.key).toBe('field_company_headquarters');
    expect(hq?.sub_fields).toHaveLength(3);
    expect(hq?.sub_fields?.[0]).toMatchObject({
      key: 'field_company_headquarters_street',
      name: 'street',
      type: 'text',
      required: 1,
    });

    const locations = fieldMap.get('locations');
    expect(locations?.type).toBe('repeater');
    expect(locations?.key).toBe('field_company_locations');
    expect(locations?.min_rows).toBe(1);
    expect(locations?.max_rows).toBe(10);
    expect(locations?.sub_fields).toHaveLength(2);
    expect(locations?.sub_fields?.[0]).toMatchObject({
      key: 'field_company_locations_branch_name',
      name: 'branch_name',
      type: 'text',
    });
  });

  it('rejects nested repeaters (repeater inside repeater) or depth > 2', () => {
    const nestedRepeaterField = {
      name: 'departments',
      type: 'repeater',
      label: 'Departments',
      fields: [
        {
          name: 'teams',
          type: 'repeater',
          label: 'Teams',
          fields: [
            { name: 'team_name', type: 'text', label: 'Team Name' },
          ],
        },
      ],
    };

    expect(() => {
      normalizeCompoundField(nestedRepeaterField, 'company', undefined, 1);
    }).toThrow(/Nested repeaters \(repeater inside repeater\) are not permitted in v1/);
  });
});

