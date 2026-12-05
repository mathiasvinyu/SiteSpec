import type { CatalogBlockDefinition } from '../types.js';

export const processDefinition: CatalogBlockDefinition = {
  slug: 'process',
  category: 'process',
  labels: {
    singular: 'Process Steps',
    plural: 'Process Steps',
  },
  tags: ['process', 'steps', 'timeline', 'how-it-works'],
  variants: [
    { value: 'steps', label: 'Numbered 1-2-3 Steps', isDefault: true },
    { value: 'timeline', label: 'Vertical Chronological Timeline' },
  ],
  fields: [
    { name: 'heading', type: 'text', defaultValue: 'How It Works' },
    { name: 'subheading', type: 'textarea' },
    {
      name: 'steps',
      type: 'array',
      fields: [
        { name: 'stepNumber', type: 'text' },
        { name: 'title', type: 'text', required: true },
        { name: 'description', type: 'textarea' },
      ],
    },
  ],
  sampleData: {
    steps: {
      blockType: 'process',
      heading: 'A Simple, Proven Methodology',
      steps: [
        { stepNumber: '01', title: 'Define the Specification', description: 'Capture information architecture and data models.' },
        { stepNumber: '02', title: 'Connect Headless CMS', description: 'Generate matching schemas in Payload, Sanity, or WordPress.' },
        { stepNumber: '03', title: 'Deploy Globally', description: 'Deterministic build and zero-latency CDN distribution.' },
      ],
    },
  },
};
