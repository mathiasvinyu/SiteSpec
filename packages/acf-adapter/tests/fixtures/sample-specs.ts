export const sampleBasicSpec = {
  meta: {
    siteSpecVersion: '1.0.0',
    title: 'Consulting Firm',
    domain: 'consulting.example.com',
  },
  content: {
    entities: [
      {
        name: 'service',
        label: 'Service',
        description: 'Professional consulting service',
        fields: [
          {
            name: 'title',
            type: 'text',
            label: 'Service Title',
            description: 'The primary headline of the service',
            required: true,
            maxLength: 100,
          },
          {
            name: 'summary',
            type: 'textarea',
            label: 'Summary',
            required: false,
          },
          {
            name: 'content',
            type: 'richText',
            label: 'Detailed Content',
            required: true,
          },
          {
            name: 'order',
            type: 'number',
            label: 'Display Order',
            required: false,
          },
          {
            name: 'featured',
            type: 'boolean',
            label: 'Is Featured',
            required: false,
          },
          {
            name: 'status',
            type: 'select',
            label: 'Service Status',
            options: ['Active', 'Draft', 'Archived'],
            required: true,
          },
          {
            name: 'launch_date',
            type: 'date',
            label: 'Launch Date',
            required: false,
          },
          {
            name: 'website_url',
            type: 'url',
            label: 'External Link',
            required: false,
          },
          {
            name: 'contact_email',
            type: 'email',
            label: 'Inquiry Email',
            required: false,
          },
          {
            name: 'hero_image',
            type: 'image',
            label: 'Hero Image',
            required: true,
          },
          {
            name: 'portfolio_gallery',
            type: 'gallery',
            label: 'Portfolio Gallery',
            required: false,
          },
          {
            name: 'brochure_file',
            type: 'file',
            label: 'Brochure PDF',
            required: false,
          },
        ],
      },
    ],
  },
};

