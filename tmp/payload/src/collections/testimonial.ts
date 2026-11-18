import type { CollectionConfig } from 'payload';

export const TestimonialCollection: CollectionConfig = {
  slug: 'testimonial',
  admin: {
    useAsTitle: 'authorName'
  },
  access: {
    read: () => true
  },
  fields: [
    {
      name: 'quote',
      type: 'textarea',
      required: true
    },
    {
      name: 'authorName',
      type: 'text',
      required: true
    },
    {
      name: 'authorRole',
      type: 'text',
      required: true
    },
    {
      name: 'companyName',
      type: 'text',
      required: true
    },
    {
      name: 'verifiedDate',
      type: 'date',
      required: true
    },
    {
      name: 'featured',
      type: 'checkbox',
      required: true
    }
  ]
};
