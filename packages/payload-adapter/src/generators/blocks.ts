/**
 * Generates modular Payload 3.x Block configurations for dynamic visual page layouts.
 */

export function generatePayloadBlockDefinitions(): string {
  return `import type { Block } from 'payload';

export const HeroBlock: Block = {
  slug: 'hero',
  labels: {
    singular: 'Hero Section',
    plural: 'Hero Sections',
  },
  fields: [
    {
      name: 'overline',
      type: 'text',
    },
    {
      name: 'headline',
      type: 'text',
      required: true,
      defaultValue: 'Empowering Digital Innovation',
    },
    {
      name: 'subheadline',
      type: 'textarea',
      defaultValue: 'Build, iterate, and deploy modern applications seamlessly.',
    },
    {
      name: 'primaryCta',
      type: 'group',
      fields: [
        {
          name: 'label',
          type: 'text',
          defaultValue: 'Get Started',
        },
        {
          name: 'url',
          type: 'text',
          defaultValue: '/contact',
        },
        {
          name: 'targetPageId',
          type: 'text',
        },
      ],
    },
    {
      name: 'variant',
      type: 'text',
      defaultValue: 'default',
    },
    {
      name: 'backgroundImage',
      type: 'upload',
      relationTo: 'media',
    },
  ],
};

export const StatsBlock: Block = {
  slug: 'stats',
  labels: {
    singular: 'Stats Section',
    plural: 'Stats Sections',
  },
  fields: [
    {
      name: 'overline',
      type: 'text',
    },
    {
      name: 'headline',
      type: 'text',
      defaultValue: 'Proven Impact',
    },
    {
      name: 'variant',
      type: 'text',
      defaultValue: 'default',
    },
    {
      name: 'items',
      type: 'array',
      fields: [
        {
          name: 'value',
          type: 'text',
          required: true,
        },
        {
          name: 'label',
          type: 'text',
          required: true,
        },
        {
          name: 'context',
          type: 'text',
        },
      ],
    },
  ],
};

export const FeaturesBlock: Block = {
  slug: 'features',
  labels: {
    singular: 'Feature Grid',
    plural: 'Feature Grids',
  },
  fields: [
    {
      name: 'overline',
      type: 'text',
    },
    {
      name: 'headline',
      type: 'text',
      defaultValue: 'Core Capabilities',
    },
    {
      name: 'subheadline',
      type: 'textarea',
    },
    {
      name: 'columns',
      type: 'number',
      defaultValue: 3,
    },
    {
      name: 'variant',
      type: 'text',
      defaultValue: 'default',
    },
    {
      name: 'items',
      type: 'array',
      fields: [
        {
          name: 'title',
          type: 'text',
          required: true,
        },
        {
          name: 'description',
          type: 'textarea',
        },
        {
          name: 'icon',
          type: 'text',
        },
      ],
    },
  ],
};

export const TestimonialsBlock: Block = {
  slug: 'testimonials',
  labels: {
    singular: 'Testimonials Section',
    plural: 'Testimonials Sections',
  },
  fields: [
    {
      name: 'overline',
      type: 'text',
    },
    {
      name: 'headline',
      type: 'text',
      defaultValue: 'What Our Clients Say',
    },
    {
      name: 'variant',
      type: 'text',
      defaultValue: 'default',
    },
    {
      name: 'items',
      type: 'array',
      fields: [
        {
          name: 'quote',
          type: 'textarea',
          required: true,
        },
        {
          name: 'author',
          type: 'text',
          required: true,
        },
        {
          name: 'role',
          type: 'text',
        },
        {
          name: 'company',
          type: 'text',
        },
      ],
    },
  ],
};

export const CtaBlock: Block = {
  slug: 'cta',
  labels: {
    singular: 'Call to Action',
    plural: 'Call to Actions',
  },
  fields: [
    {
      name: 'overline',
      type: 'text',
    },
    {
      name: 'headline',
      type: 'text',
      required: true,
      defaultValue: 'Ready to elevate your digital experience?',
    },
    {
      name: 'subheadline',
      type: 'textarea',
      defaultValue: 'Speak with our technical architects and start your transformation today.',
    },
    {
      name: 'primaryCta',
      type: 'group',
      fields: [
        {
          name: 'label',
          type: 'text',
          defaultValue: 'Schedule Consultation',
        },
        {
          name: 'url',
          type: 'text',
          defaultValue: '/contact',
        },
        {
          name: 'targetPageId',
          type: 'text',
        },
      ],
    },
    {
      name: 'variant',
      type: 'text',
      defaultValue: 'default',
    },
  ],
};

export const MediaGalleryBlock: Block = {
  slug: 'mediaGallery',
  labels: {
    singular: 'Media Gallery',
    plural: 'Media Galleries',
  },
  fields: [
    {
      name: 'overline',
      type: 'text',
    },
    {
      name: 'headline',
      type: 'text',
      defaultValue: 'Featured Media',
    },
    {
      name: 'columns',
      type: 'number',
      defaultValue: 2,
    },
    {
      name: 'variant',
      type: 'text',
      defaultValue: 'default',
    },
  ],
};

export const RichTextBlock: Block = {
  slug: 'richText',
  labels: {
    singular: 'Rich Text Section',
    plural: 'Rich Text Sections',
  },
  fields: [
    {
      name: 'heading',
      type: 'text',
    },
    {
      name: 'content',
      type: 'richText',
      required: true,
    },
  ],
};

export const pageBlocks: Block[] = [
  HeroBlock,
  StatsBlock,
  FeaturesBlock,
  TestimonialsBlock,
  CtaBlock,
  MediaGalleryBlock,
  RichTextBlock,
];
`;
}
