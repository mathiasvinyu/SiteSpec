import { ContractMapper } from '@sitespec/adapter-framework';

export function compileSanitySchema(entity: any): string {
  const name = entity.slug || entity.id || entity.name || 'documentType';
  const title = entity.title || entity.name || name;
  const fields = entity.fields || [];

  const fieldDefs = fields.map((f: any) => {
    const rawType = f.type || 'string';
    const fieldType = ContractMapper.mapToSanity(rawType);
    const refTarget = f.target ? `, to: [{ type: '${f.target}' }]` : '';
    return `    defineField({
      name: '${f.name || f.id}',
      title: '${f.title || f.label || f.name || f.id}',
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
