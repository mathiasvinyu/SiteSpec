import type { CatalogBlockDefinition } from '../types.js';

export const teamDefinition: CatalogBlockDefinition = {
  slug: 'team',
  category: 'team',
  labels: {
    singular: 'Team Showcase',
    plural: 'Team Showcases',
  },
  tags: ['team', 'leadership', 'people', 'about'],
  variants: [
    { value: 'grid', label: 'Team Member Grid', isDefault: true },
    { value: 'avatars', label: 'Compact Avatar Cluster' },
  ],
  fields: [
    { name: 'heading', type: 'text', defaultValue: 'Meet Our Leadership' },
    { name: 'subheading', type: 'textarea' },
    {
      name: 'members',
      type: 'array',
      fields: [
        { name: 'name', type: 'text', required: true },
        { name: 'role', type: 'text', required: true },
        { name: 'bio', type: 'textarea' },
        { name: 'photo', type: 'upload' },
        { name: 'linkedInUrl', type: 'text' },
      ],
    },
  ],
  sampleData: {
    grid: {
      blockType: 'team',
      heading: 'Leadership & Engineering Team',
      subheading: 'Decades of combined experience in compiler engineering and digital platforms.',
      members: [
        { name: 'Elena Rostova', role: 'Chief Technology Officer', bio: 'Former distributed systems lead.' },
        { name: 'David Kim', role: 'Head of Architecture', bio: 'Pioneer in headless CMS standards.' },
      ],
    },
  },
};
