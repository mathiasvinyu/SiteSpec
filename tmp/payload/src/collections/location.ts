import type { CollectionConfig } from 'payload';

export const LocationCollection: CollectionConfig = {
  slug: 'location',
  admin: {
    useAsTitle: 'city'
  },
  access: {
    read: () => true
  },
  fields: [
    {
      name: 'city',
      type: 'text',
      required: true
    },
    {
      name: 'country',
      type: 'text',
      required: true
    },
    {
      name: 'address',
      type: 'text',
      required: true
    },
    {
      name: 'phone',
      type: 'text',
      required: true
    },
    {
      name: 'email',
      type: 'text',
      required: true
    }
  ]
};
