import { ContractMapper } from '@sitespec/adapter-framework';

function toPascalCase(str: string): string {
  return str
    .replace(/[-_](\w)/g, (_, c) => c.toUpperCase())
    .replace(/^(\w)/, (_, c) => c.toUpperCase());
}

export function compilePayloadCollection(entity: any): string {
  const slug = entity.slug || entity.id || 'collection';
  const name = toPascalCase(slug);
  const fields = entity.fields || [];

  const fieldDefs = fields.map((f: any) => {
    const rawType = f.type || 'text';
    const type = ContractMapper.mapToPayload(rawType);
    const relationTo = f.target ? `, relationTo: '${f.target}'` : type === 'upload' ? ", relationTo: 'media'" : '';
    const arraySubfields = type === 'array' ? `,
      fields: [
        {
          name: 'value',
          type: 'text'
        }
      ]` : '';
    return `    {
      name: '${f.name || f.id}',
      type: '${type}'${relationTo}${arraySubfields},
      required: ${Boolean(f.required)}
    }`;
  }).join(',\n');

  const identifierField = entity.identifierField || fields.find((f: any) => f.id === 'title' || f.name === 'title' || f.id === 'name' || f.name === 'name' || f.id === 'tierName' || f.id === 'toolName')?.id || fields[0]?.id || 'id';

  return `import type { CollectionConfig } from 'payload';

export const ${name}Collection: CollectionConfig = {
  slug: '${slug}',
  admin: {
    useAsTitle: '${identifierField}'
  },
  access: {
    read: () => true
  },
  fields: [
${fieldDefs}
  ]
};
`;
}

export function compilePagesCollection(): string {
  return `import type { CollectionConfig } from 'payload';
import { pageBlocks } from '../blocks';

export const PagesCollection: CollectionConfig = {
  slug: 'pages',
  admin: {
    useAsTitle: 'title',
    defaultColumns: ['title', 'slug', 'updatedAt'],
  },
  access: {
    read: () => true,
  },
  fields: [
    {
      name: 'title',
      type: 'text',
      required: true,
    },
    {
      name: 'slug',
      type: 'text',
      required: true,
      unique: true,
      index: true,
      admin: {
        position: 'sidebar',
      },
    },
    {
      name: 'meta',
      type: 'group',
      fields: [
        {
          name: 'description',
          type: 'textarea',
        },
      ],
      admin: {
        position: 'sidebar',
      },
    },
    {
      name: 'layout',
      type: 'blocks',
      blocks: pageBlocks,
      required: true,
    },
  ],
};
`;
}

export function compileUsersCollection(): string {
  return `import type { CollectionConfig } from 'payload';

export const UsersCollection: CollectionConfig = {
  slug: 'users',
  auth: true,
  admin: {
    useAsTitle: 'email'
  },
  fields: [
    {
      name: 'name',
      type: 'text'
    }
  ]
};
`;
}

export function compileMediaCollection(): string {
  return `import type { CollectionConfig } from 'payload';

export const MediaCollection: CollectionConfig = {
  slug: 'media',
  upload: {
    staticDir: 'media'
  },
  access: {
    read: () => true
  },
  fields: [
    {
      name: 'alt',
      type: 'text',
      required: true
    }
  ]
};
`;
}
