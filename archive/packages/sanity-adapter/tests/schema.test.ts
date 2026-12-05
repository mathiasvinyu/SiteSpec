import { describe, it, expect } from 'vitest';
import { compileSanitySchema } from '../src/generators/schemas.js';

describe('Sanity Schema Compilation', () => {
  it('compiles SiteSpec entity into Sanity schema definition', () => {
    const entity = {
      id: 'article',
      slug: 'article',
      title: 'Blog Article',
      fields: [
        { name: 'title', title: 'Title', type: 'string' },
        { name: 'author', title: 'Author', type: 'reference', target: 'author' }
      ]
    };

    const code = compileSanitySchema(entity);
    expect(code).toContain("name: 'article'");
    expect(code).toContain("type: 'document'");
    expect(code).toContain("name: 'title'");
    expect(code).toContain("type: 'reference'");
    expect(code).toContain("to: [{ type: 'author' }]");
  });
});

