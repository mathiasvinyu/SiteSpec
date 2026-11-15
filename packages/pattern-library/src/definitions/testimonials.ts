import type { CatalogBlockDefinition } from '../types.js';

export const testimonialsDefinition: CatalogBlockDefinition = {
  slug: 'testimonials',
  category: 'testimonials',
  labels: {
    singular: 'Testimonial Section',
    plural: 'Testimonial Sections',
  },
  tags: ['social-proof', 'reviews', 'quotes', 'trust'],
  variants: [
    { value: 'grid', label: 'Review Cards Grid', isDefault: true },
    { value: 'slider', label: 'Interactive Quote Carousel' },
    { value: 'single', label: 'Large Featured Quote' },
  ],
  fields: [
    { name: 'variant', type: 'select', label: 'Layout Variant', defaultValue: 'grid' },
    { name: 'heading', type: 'text', label: 'Section Heading', defaultValue: 'Trusted by Industry Leaders' },
    {
      name: 'testimonials',
      type: 'array',
      fields: [
        { name: 'quote', type: 'textarea', required: true },
        { name: 'author', type: 'text', required: true },
        { name: 'role', type: 'text' },
        { name: 'company', type: 'text' },
        { name: 'avatar', type: 'upload' },
      ],
    },
  ],
  sampleData: {
    grid: {
      blockType: 'testimonials',
      variant: 'grid',
      heading: 'Trusted by Forward-Thinking Digital Teams',
      testimonials: [
        {
          quote: 'SiteSpec completely eliminated our framework migration headaches. We swapped from WordPress to Payload in hours without losing SEO rankings.',
          author: 'Sarah Chen',
          role: 'Head of Engineering',
          company: 'Acme Cloud Dynamics',
        },
        {
          quote: 'The visual builder allows our marketing team to build high-conversion landing pages while our developers sleep peacefully.',
          author: 'Marcus Vance',
          role: 'VP of Product',
          company: 'Global Fintech Ventures',
        },
      ],
    },
  },
};
