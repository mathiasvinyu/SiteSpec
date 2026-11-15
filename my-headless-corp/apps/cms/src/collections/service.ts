import type { CollectionConfig } from 'payload';

export const ServiceCollection: CollectionConfig = {
  slug: 'service',
  admin: {
    useAsTitle: 'title'
  },
  access: {
    read: () => true
  },
  fields: [
    {
      name: 'title',
      type: 'text',
      required: true
    },
    {
      name: 'slug',
      type: 'text',
      required: true
    },
    {
      name: 'shortSummary',
      type: 'textarea',
      required: true
    },
    {
      name: 'body',
      type: 'richText',
      required: true
    },
    {
      name: 'typicalPaybackMonths',
      type: 'number',
      required: true
    },
    {
      name: 'featured',
      type: 'checkbox',
      required: true
    },
    {
      name: 'displayOrder',
      type: 'number',
      required: true
    },
    {
      name: 'deliverables',
      type: 'array',
      fields: [
        {
          name: 'value',
          type: 'text'
        }
      ],
      required: true
    }
  ]
};
