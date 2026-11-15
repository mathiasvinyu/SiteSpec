import type { CatalogBlockDefinition } from '../types.js';

export const heroDefinition: CatalogBlockDefinition = {
  slug: 'hero',
  category: 'hero',
  labels: {
    singular: 'Hero Section',
    plural: 'Hero Sections',
  },
  tags: ['banner', 'header', 'intro', 'landing'],
  variants: [
    {
      value: 'split',
      label: 'Split Screen with Media',
      description: 'Side-by-side headline copy with an image or product mockup on the right.',
      isDefault: true,
    },
    {
      value: 'centered',
      label: 'Centered Minimalist',
      description: 'Centered badge, high-impact headline, subcopy, and dual call-to-action buttons.',
    },
    {
      value: 'lead-capture',
      label: 'Direct Lead Capture Form',
      description: 'Hero headline with an embedded email subscription or demo booking form.',
    },
  ],
  fields: [
    { name: 'variant', type: 'select', label: 'Layout Variant', defaultValue: 'split' },
    { name: 'badge', type: 'text', label: 'Announcement Badge' },
    { name: 'heading', type: 'text', label: 'Main Headline', required: true },
    { name: 'subheading', type: 'textarea', label: 'Sub-headline Description' },
    { name: 'ctaText', type: 'text', label: 'Primary Button Label' },
    { name: 'ctaUrl', type: 'text', label: 'Primary Button Destination' },
    { name: 'secondaryCtaText', type: 'text', label: 'Secondary Button Label' },
    { name: 'secondaryCtaUrl', type: 'text', label: 'Secondary Button Destination' },
    { name: 'backgroundImage', type: 'upload', label: 'Featured Image / Media' },
  ],
  sampleData: {
    split: {
      blockType: 'hero',
      variant: 'split',
      badge: '🚀 Next-Generation Architecture',
      heading: 'Transform Business Vision Into Production Websites',
      subheading: 'Deterministic, specification-first web engineering that frees your digital properties from CMS and framework lock-in.',
      ctaText: 'Start Building',
      ctaUrl: '/get-started',
      secondaryCtaText: 'View Demo',
      secondaryCtaUrl: '/demo',
    },
    centered: {
      blockType: 'hero',
      variant: 'centered',
      badge: '✨ SiteSpec Platform 2.0',
      heading: 'The Modern Specification Platform',
      subheading: 'Build once. Run on Astro, Payload, or WordPress. 100% portable.',
      ctaText: 'Explore Features',
      ctaUrl: '/features',
    },
  },
};
