import type { CollectionConfig } from 'payload';

export const IntegrationToolCollection: CollectionConfig = {
  slug: 'integration-tool',
  admin: {
    useAsTitle: 'toolName'
  },
  access: {
    read: () => true
  },
  fields: [
    {
      name: 'toolName',
      type: 'text',
      required: true
    },
    {
      name: 'category',
      type: 'text',
      required: true
    },
    {
      name: 'logoUrl',
      type: 'text',
      required: true
    }
  ]
};
