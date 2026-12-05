import type { CatalogBlockDefinition } from '../types.js';

export const featuresDefinition: CatalogBlockDefinition = {
  slug: 'features',
  category: 'features',
  labels: {
    singular: 'Feature Showcase',
    plural: 'Feature Showcases',
  },
  tags: ['features', 'grid', 'bento', 'capabilities'],
  variants: [
    { value: 'grid', label: '3-Column Card Grid', isDefault: true },
    { value: 'bento', label: 'Bento Grid Layout', description: 'Asymmetrical modern bento box layout with prominent focal cards.' },
    { value: 'list', label: 'Detailed Alternating List', description: 'Zig-zag alternating image and feature text sections.' },
  ],
  fields: [
    { name: 'variant', type: 'select', label: 'Layout Variant', defaultValue: 'grid' },
    { name: 'badge', type: 'text', label: 'Section Badge' },
    { name: 'heading', type: 'text', label: 'Section Heading', required: true },
    { name: 'subheading', type: 'textarea', label: 'Section Subheading' },
    {
      name: 'items',
      type: 'array',
      label: 'Feature Items',
      fields: [
        { name: 'title', type: 'text', required: true },
        { name: 'description', type: 'textarea' },
        { name: 'icon', type: 'text' },
        { name: 'badge', type: 'text' },
      ],
    },
  ],
  sampleData: {
    grid: {
      blockType: 'features',
      variant: 'grid',
      badge: 'Core Capabilities',
      heading: 'Engineered for Enterprise Performance',
      subheading: 'Everything required to deliver sub-second websites with zero runtime maintenance.',
      items: [
        {
          title: 'Deterministic Code Generation',
          description: '100% reproducible AST builds without hallucinated AI artifacts.',
          icon: 'cpu',
        },
        {
          title: 'CMS Freedom',
          description: 'Seamlessly interchange Payload 3.x, Sanity Studio v3, or WordPress Headless.',
          icon: 'database',
        },
        {
          title: 'Offline Resilience',
          description: 'Instant edge builds with local SQLite cache fallback when remote APIs fail.',
          icon: 'shield-check',
        },
      ],
    },
  },
};
