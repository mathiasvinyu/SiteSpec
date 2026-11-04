import { describe, it, expect } from 'vitest';
import { compilePayloadCollection } from '../src/generators/collections.js';

describe('Payload Collection Compilation', () => {
  it('compiles SiteSpec entity into Payload collection config', () => {
    const entity = {
      id: 'product',
      slug: 'products',
      fields: [
        { name: 'name', type: 'string', required: true },
        { name: 'price', type: 'number' },
        { name: 'featuredImage', type: 'image' },
        { name: 'category', type: 'reference', target: 'categories' }
      ]
    };

    const code = compilePayloadCollection(entity);
    expect(code).toContain("slug: 'products'");
    expect(code).toContain("name: 'name'");
    expect(code).toContain('required: true');
    expect(code).toContain("type: 'upload'");
    expect(code).toContain("relationTo: 'media'");
    expect(code).toContain("type: 'relationship'");
    expect(code).toContain("relationTo: 'categories'");
  });
});

