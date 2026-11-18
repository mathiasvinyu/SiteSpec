import type { CollectionConfig } from 'payload';

export const PricingTierCollection: CollectionConfig = {
  slug: 'pricing-tier',
  admin: {
    useAsTitle: 'tierName'
  },
  access: {
    read: () => true
  },
  fields: [
    {
      name: 'tierName',
      type: 'text',
      required: true
    },
    {
      name: 'monthlyBase',
      type: 'number',
      required: true
    },
    {
      name: 'includedEvents',
      type: 'text',
      required: true
    },
    {
      name: 'featuresList',
      type: 'text',
      required: true
    }
  ]
};
