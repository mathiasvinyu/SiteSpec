import type { CatalogBlockDefinition } from '../types.js';

export const faqDefinition: CatalogBlockDefinition = {
  slug: 'faq',
  category: 'faq',
  labels: {
    singular: 'FAQ Section',
    plural: 'FAQ Sections',
  },
  tags: ['faq', 'questions', 'support', 'help'],
  variants: [
    { value: 'accordion', label: 'Collapsible Accordion', isDefault: true },
    { value: 'two-column', label: 'Two-Column Static Grid' },
  ],
  fields: [
    { name: 'heading', type: 'text', defaultValue: 'Frequently Asked Questions' },
    { name: 'subheading', type: 'textarea' },
    {
      name: 'items',
      type: 'array',
      fields: [
        { name: 'question', type: 'text', required: true },
        { name: 'answer', type: 'textarea', required: true },
      ],
    },
  ],
  sampleData: {
    accordion: {
      blockType: 'faq',
      heading: 'Frequently Asked Questions',
      items: [
        {
          question: 'Can I swap my CMS later without rebuilding my site?',
          answer: 'Yes. Because SiteSpec uses canonical data models, you can switch from WordPress to Payload or Sanity in minutes without rewriting frontend components.',
        },
        {
          question: 'Does SiteSpec require client-side JavaScript?',
          answer: 'No. Astro compiles all blocks into static, accessible HTML with zero unnecessary client JS runtime overhead.',
        },
      ],
    },
  },
};
