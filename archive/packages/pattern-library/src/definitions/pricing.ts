import type { CatalogBlockDefinition } from '../types.js';

export const pricingDefinition: CatalogBlockDefinition = {
  slug: 'pricing',
  category: 'pricing',
  labels: {
    singular: 'Pricing Table',
    plural: 'Pricing Tables',
  },
  tags: ['pricing', 'plans', 'subscriptions', 'tiers'],
  variants: [
    { value: 'cards', label: 'Tiered Pricing Cards', isDefault: true },
    { value: 'matrix', label: 'Feature Comparison Matrix' },
    { value: 'minimal', label: 'Single Plan / Flat Rate' },
  ],
  fields: [
    { name: 'variant', type: 'select', label: 'Layout Variant', defaultValue: 'cards' },
    { name: 'heading', type: 'text', label: 'Section Heading', required: true },
    { name: 'subheading', type: 'textarea', label: 'Section Subheading' },
    {
      name: 'tiers',
      type: 'array',
      label: 'Pricing Tiers',
      fields: [
        { name: 'name', type: 'text', required: true },
        { name: 'price', type: 'text', required: true },
        { name: 'period', type: 'text', defaultValue: '/month' },
        { name: 'description', type: 'textarea' },
        { name: 'isPopular', type: 'boolean' },
        { name: 'buttonText', type: 'text', defaultValue: 'Get Started' },
        { name: 'buttonUrl', type: 'text', defaultValue: '/checkout' },
        { name: 'features', type: 'array' },
      ],
    },
  ],
  sampleData: {
    cards: {
      blockType: 'pricing',
      variant: 'cards',
      heading: 'Transparent, Scalable Pricing',
      subheading: 'Choose the plan that fits your organizational needs. No hidden charges.',
      tiers: [
        {
          name: 'Starter',
          price: '$49',
          period: '/month',
          description: 'Perfect for small business sites and personal portfolios.',
          features: ['1 Production Site', 'Payload CMS Integration', 'Community Support'],
        },
        {
          name: 'Growth',
          price: '$149',
          period: '/month',
          isPopular: true,
          description: 'Designed for scaling digital agencies and SaaS platforms.',
          features: ['5 Production Sites', 'All CMS Adapters', 'Live Studio Sync', 'Priority SLA'],
        },
        {
          name: 'Enterprise',
          price: 'Custom',
          period: '',
          description: 'Dedicated infrastructure with bespoke adapter support.',
          features: ['Unlimited Sites', 'Custom Adapter Engine', 'Dedicated Architect'],
        },
      ],
    },
  },
};
