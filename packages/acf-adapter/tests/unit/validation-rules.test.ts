import { describe, it, expect } from 'vitest';
import { generateACF } from '../../src/index.js';
import { validateChoicesNotEmpty, transformValidationRules } from '../../src/normalizer/validations.js';

describe('User Story 2: Validation Rules & Constraints Mapping', () => {
  it('maps constraints (required, minLength, maxLength, min, max, choices) to ACF parameters', async () => {
    const spec = {
      content: {
        entities: [
          {
            name: 'product',
            label: 'Product',
            fields: [
              {
                name: 'sku',
                type: 'text',
                label: 'SKU Code',
                required: true,
                minLength: 4,
                maxLength: 12,
              },
              {
                name: 'price',
                type: 'number',
                label: 'Price',
                required: true,
                min: 0,
                max: 99999,
                step: 0.01,
              },
              {
                name: 'tier',
                type: 'select',
                label: 'Product Tier',
                options: ['Basic', 'Pro', 'Enterprise'],
                required: true,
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

    const sku = fieldMap.get('sku');
    expect(sku?.required).toBe(1);
    expect(sku?.maxlength).toBe(12);

    const price = fieldMap.get('price');
    expect(price?.required).toBe(1);
    expect(price?.min).toBe(0);
    expect(price?.max).toBe(99999);
    expect(price?.step).toBe(0.01);

    const tier = fieldMap.get('tier');
    expect(tier?.required).toBe(1);
    expect(tier?.choices).toEqual({
      basic: 'Basic',
      pro: 'Pro',
      enterprise: 'Enterprise',
    });
  });

  it('fails validation when select field has empty options', () => {
    expect(() => {
      validateChoicesNotEmpty('status', {});
    }).toThrow(/Select field 'status' must declare at least one option/);
  });
});

