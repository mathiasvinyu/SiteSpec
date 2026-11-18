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
      name: 'secondaryCta',
      type: 'group',
      fields: [
        {
          name: 'label',
          type: 'text',
        },
        {
          name: 'url',
          type: 'text',
        },
        {
          name: 'targetPageId',
          type: 'text',
        },
      ],
    },
    {
      name: 'badgeItems',
      type: 'array',
      fields: [
        {
          name: 'text',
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

export const PricingBlock: Block = {
  slug: 'pricing',
  labels: {
    singular: 'Pricing Table',
    plural: 'Pricing Tables',
  },
  fields: [
    {
      name: 'overline',
      type: 'text',
    },
    {
      name: 'headline',
      type: 'text',
      defaultValue: 'Predictable Pricing',
    },
    {
      name: 'subheadline',
      type: 'textarea',
    },
    {
      name: 'variant',
      type: 'text',
      defaultValue: 'default',
    },
    {
      name: 'tiers',
      type: 'array',
      fields: [
        {
          name: 'name',
          type: 'text',
          required: true,
        },
        {
          name: 'price',
          type: 'text',
          required: true,
        },
        {
          name: 'period',
          type: 'text',
          defaultValue: '/ month',
        },
        {
          name: 'description',
          type: 'textarea',
        },
        {
          name: 'features',
          type: 'array',
          fields: [
            {
              name: 'feature',
              type: 'text',
            },
          ],
        },
        {
          name: 'highlighted',
          type: 'checkbox',
          defaultValue: false,
        },
        {
          name: 'cta',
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
      ],
    },
  ],
};

export const FaqBlock: Block = {
  slug: 'faq',
  labels: {
    singular: 'FAQ Section',
    plural: 'FAQ Sections',
  },
  fields: [
    {
      name: 'overline',
      type: 'text',
    },
    {
      name: 'headline',
      type: 'text',
      defaultValue: 'Frequently Asked Questions',
    },
    {
      name: 'subheadline',
      type: 'textarea',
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
          name: 'question',
          type: 'text',
          required: true,
        },
        {
          name: 'answer',
          type: 'textarea',
          required: true,
        },
      ],
    },
  ],
};

export const LogoCloudBlock: Block = {
  slug: 'logoCloud',
  labels: {
    singular: 'Logo Cloud',
    plural: 'Logo Clouds',
  },
  fields: [
    {
      name: 'overline',
      type: 'text',
    },
    {
      name: 'headline',
      type: 'text',
      defaultValue: 'Trusted by Industry Leaders',
    },
    {
      name: 'variant',
      type: 'text',
      defaultValue: 'default',
    },
    {
      name: 'logos',
      type: 'array',
      fields: [
        {
          name: 'name',
          type: 'text',
        },
        {
          name: 'image',
          type: 'upload',
          relationTo: 'media',
        },
      ],
    },
  ],
};

export const ProcessStepsBlock: Block = {
  slug: 'processSteps',
  labels: {
    singular: 'Process Steps',
    plural: 'Process Steps',
  },
  fields: [
    {
      name: 'overline',
      type: 'text',
    },
    {
      name: 'headline',
      type: 'text',
      defaultValue: 'How It Works',
    },
    {
      name: 'subheadline',
      type: 'textarea',
    },
    {
      name: 'variant',
      type: 'text',
      defaultValue: 'default',
    },
    {
      name: 'steps',
      type: 'array',
      fields: [
        {
          name: 'stepNumber',
          type: 'number',
        },
        {
          name: 'title',
          type: 'text',
          required: true,
        },
        {
          name: 'description',
          type: 'textarea',
        },
      ],
    },
  ],
};

export const TeamGridBlock: Block = {
  slug: 'teamGrid',
  labels: {
    singular: 'Team Grid',
    plural: 'Team Grids',
  },
  fields: [
    {
      name: 'overline',
      type: 'text',
    },
    {
      name: 'headline',
      type: 'text',
      defaultValue: 'Leadership & Team',
    },
    {
      name: 'subheadline',
      type: 'textarea',
    },
    {
      name: 'members',
      type: 'array',
      fields: [
        {
          name: 'name',
          type: 'text',
          required: true,
        },
        {
          name: 'role',
          type: 'text',
        },
        {
          name: 'bio',
          type: 'textarea',
        },
        {
          name: 'image',
          type: 'upload',
          relationTo: 'media',
        },
      ],
    },
  ],
};

export const ContactFormBlock: Block = {
  slug: 'contactForm',
  labels: {
    singular: 'Contact Form',
    plural: 'Contact Forms',
  },
  fields: [
    {
      name: 'overline',
      type: 'text',
    },
    {
      name: 'headline',
      type: 'text',
      defaultValue: 'Get in Touch',
    },
    {
      name: 'subheadline',
      type: 'textarea',
    },
    {
      name: 'submitLabel',
      type: 'text',
      defaultValue: 'Send Message',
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
  PricingBlock,
  FaqBlock,
  LogoCloudBlock,
  ProcessStepsBlock,
  TeamGridBlock,
  ContactFormBlock,
  TestimonialsBlock,
  CtaBlock,
  MediaGalleryBlock,
  RichTextBlock,
];
`;
}
