export function compilePayloadCollection(entity: any): string {
  const slug = entity.slug || entity.id || 'collection';
  const fields = entity.fields || [];

  const fieldDefs = fields.map((f: any) => {
    const type = f.type === 'reference' ? 'relationship' : f.type === 'number' ? 'number' : f.type === 'image' ? 'upload' : 'text';
    const relationTo = f.target ? `, relationTo: '${f.target}'` : type === 'upload' ? ", relationTo: 'media'" : '';
    return `    {
      name: '${f.name}',
      type: '${type}'${relationTo},
      required: ${Boolean(f.required)}
    }`;
  }).join(',\n');

  return `import type { CollectionConfig } from 'payload/types';

export const ${slug}Collection: CollectionConfig = {
  slug: '${slug}',
  admin: {
    useAsTitle: 'title'
  },
  fields: [
${fieldDefs}
  ]
};
`;
}

