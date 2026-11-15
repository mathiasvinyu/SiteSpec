import type { CollectionConfig } from 'payload';

export const CaseStudyCollection: CollectionConfig = {
  slug: 'case-study',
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
      name: 'clientName',
      type: 'text',
      required: true
    },
    {
      name: 'publishedDate',
      type: 'date',
      required: true
    },
    {
      name: 'challenge',
      type: 'richText',
      required: true
    },
    {
      name: 'solution',
      type: 'richText',
      required: true
    },
    {
      name: 'featured',
      type: 'checkbox',
      required: true
    },
    {
      name: 'impactMetrics',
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
