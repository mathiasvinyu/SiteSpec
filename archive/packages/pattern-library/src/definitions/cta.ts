import type { CatalogBlockDefinition } from '../types.js';

export const ctaDefinition: CatalogBlockDefinition = {
  slug: 'cta',
  category: 'cta',
  labels: {
    singular: 'Call to Action',
    plural: 'Calls to Action',
  },
  tags: ['cta', 'banner', 'conversion', 'action'],
  variants: [
    { value: 'banner', label: 'Fullwidth Accent Banner', isDefault: true },
    { value: 'card', label: 'Centered Floating Card' },
    { value: 'split', label: 'Split Headline & Form' },
  ],
  fields: [
    { name: 'variant', type: 'select', label: 'Layout Variant', defaultValue: 'banner' },
    { name: 'heading', type: 'text', required: true },
    { name: 'subheading', type: 'textarea' },
    { name: 'buttonText', type: 'text', defaultValue: 'Get Started Now' },
    { name: 'buttonUrl', type: 'text', defaultValue: '/contact' },
    { name: 'secondaryButtonText', type: 'text' },
    { name: 'secondaryButtonUrl', type: 'text' },
  ],
  sampleData: {
    banner: {
      blockType: 'cta',
      variant: 'banner',
      heading: 'Ready to Modernize Your Digital Architecture?',
      subheading: 'Join hundreds of forward-thinking teams delivering specification-first websites.',
      buttonText: 'Schedule Technical Discovery',
      buttonUrl: '/contact',
      secondaryButtonText: 'Read Documentation',
      secondaryButtonUrl: '/docs',
    },
  },
};
