import type { CatalogBlockDefinition } from '../types.js';

export const socialProofDefinition: CatalogBlockDefinition = {
  slug: 'social-proof',
  category: 'social-proof',
  labels: {
    singular: 'Social Proof / Stats',
    plural: 'Social Proof / Stats',
  },
  tags: ['logos', 'ticker', 'stats', 'metrics', 'partners'],
  variants: [
    { value: 'ticker', label: 'Continuous Logo Ticker', isDefault: true },
    { value: 'stats', label: 'Metric Stat Counters' },
  ],
  fields: [
    { name: 'heading', type: 'text', defaultValue: 'Trusted by Industry Leaders' },
    {
      name: 'stats',
      type: 'array',
      fields: [
        { name: 'value', type: 'text', required: true },
        { name: 'label', type: 'text', required: true },
      ],
    },
    {
      name: 'logos',
      type: 'array',
      fields: [
        { name: 'name', type: 'text', required: true },
        { name: 'image', type: 'upload' },
      ],
    },
  ],
  sampleData: {
    stats: {
      blockType: 'social-proof',
      variant: 'stats',
      heading: 'Proven Enterprise Scale',
      stats: [
        { value: '99.99%', label: 'Uptime Reliability' },
        { value: '< 200ms', label: 'Global Edge TTFB' },
        { value: '10M+', label: 'Monthly API Requests' },
      ],
    },
  },
};
