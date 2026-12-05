import type { CatalogBlockDefinition } from '../types.js';

export const richTextDefinition: CatalogBlockDefinition = {
  slug: 'rich-text',
  category: 'rich-text',
  labels: {
    singular: 'Rich Text Article Section',
    plural: 'Rich Text Article Sections',
  },
  tags: ['prose', 'editorial', 'story', 'article', 'body'],
  variants: [
    { value: 'prose', label: 'Centered Editorial Prose', isDefault: true },
    { value: 'split', label: 'Split Story & Key Takeaways' },
  ],
  fields: [
    { name: 'heading', type: 'text' },
    { name: 'content', type: 'richText', required: true },
  ],
  sampleData: {
    prose: {
      blockType: 'rich-text',
      variant: 'prose',
      heading: 'Our Architectural Philosophy',
      content: 'Websites must be durable, portable, and independent of specific runtime vendors.',
    },
  },
};
