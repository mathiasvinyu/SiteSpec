import type { CollectionConfig } from 'payload';

export const TeamMemberCollection: CollectionConfig = {
  slug: 'team-member',
  admin: {
    useAsTitle: 'fullName'
  },
  access: {
    read: () => true
  },
  fields: [
    {
      name: 'fullName',
      type: 'text',
      required: true
    },
    {
      name: 'roleTitle',
      type: 'text',
      required: true
    },
    {
      name: 'credentials',
      type: 'text',
      required: false
    },
    {
      name: 'bio',
      type: 'textarea',
      required: true
    },
    {
      name: 'linkedinUrl',
      type: 'text',
      required: false
    },
    {
      name: 'seniorityOrder',
      type: 'number',
      required: true
    }
  ]
};
