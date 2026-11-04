export function compileSanitySchema(entity: any): string {
  const name = entity.slug || entity.id || entity.name || 'documentType';
  const title = entity.title || entity.name || name;
  const fields = entity.fields || [];

  const fieldDefs = fields.map((f: any) => {
    const fieldType = f.type === 'reference' ? 'reference' : f.type === 'image' ? 'image' : f.type === 'number' ? 'number' : 'string';
    const refTarget = f.target ? `, to: [{ type: '${f.target}' }]` : '';
    return `    defineField({
      name: '${f.name}',
      title: '${f.title || f.name}',
      type: '${fieldType}'${refTarget}
    })`;
  }).join(',\n');

  return `import { defineType, defineField } from 'sanity';

export const ${name}Schema = defineType({
  name: '${name}',
  title: '${title}',
  type: 'document',
  fields: [
${fieldDefs}
  ]
});
`;
}

