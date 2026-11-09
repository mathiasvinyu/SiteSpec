import { ContractMapper } from '@sitespec/adapter-framework';

export function compilePayloadCollection(entity: any): string {
  const slug = entity.slug || entity.id || 'collection';
  const fields = entity.fields || [];

  const fieldDefs = fields.map((f: any) => {
    const rawType = f.type || 'text';
    const type = ContractMapper.mapToPayload(rawType);
    const relationTo = f.target ? `, relationTo: '${f.target}'` : type === 'upload' ? ", relationTo: 'media'" : '';
    return `    {
      name: '${f.name || f.id}',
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
