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
      name: 'heading',
      type: 'text',
      required: true,
      defaultValue: 'Empowering Digital Innovation',
    },
    {
      name: 'subheading',
      type: 'textarea',
      defaultValue: 'Build, iterate, and deploy modern applications seamlessly.',
    },
    {
      name: 'ctaText',
      type: 'text',
      defaultValue: 'Explore Services',
    },
    {
      name: 'ctaUrl',
      type: 'text',
      defaultValue: '/services',
    },
    {
      name: 'backgroundImage',
      type: 'upload',
      relationTo: 'media',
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
      name: 'heading',
      type: 'text',
      defaultValue: 'Core Capabilities',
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
    singular: 'Testimonials Slider',
    plural: 'Testimonials Sliders',
  },
  fields: [
    {
      name: 'heading',
      type: 'text',
      defaultValue: 'What Our Clients Say',
    },
    {
      name: 'testimonials',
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
      name: 'heading',
      type: 'text',
      required: true,
      defaultValue: 'Ready to elevate your digital experience?',
    },
    {
      name: 'subheading',
      type: 'textarea',
      defaultValue: 'Speak with our technical architects and start your transformation today.',
    },
    {
      name: 'buttonText',
      type: 'text',
      defaultValue: 'Schedule Consultation',
    },
    {
      name: 'buttonUrl',
      type: 'text',
      defaultValue: '/contact',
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
  FeaturesBlock,
  TestimonialsBlock,
  CtaBlock,
  RichTextBlock,
];
`;
}
