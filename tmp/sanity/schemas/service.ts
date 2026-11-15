import { defineType, defineField } from 'sanity';

export const serviceSchema = defineType({
  name: 'service',
  title: 'Service',
  type: 'document',
  fields: [
    defineField({
      name: 'title',
      title: 'Service Title',
      type: 'string'
    }),
    defineField({
      name: 'slug',
      title: 'URL Slug',
      type: 'string'
    }),
    defineField({
      name: 'shortSummary',
      title: 'Executive Summary',
      type: 'text'
    }),
    defineField({
      name: 'body',
      title: 'Technical Overview',
      type: 'array'
    }),
    defineField({
      name: 'typicalPaybackMonths',
      title: 'Typical Payback (Months)',
      type: 'number'
    }),
    defineField({
      name: 'featured',
      title: 'Featured on Homepage',
      type: 'boolean'
    }),
    defineField({
      name: 'displayOrder',
      title: 'Display Order',
      type: 'number'
    }),
    defineField({
      name: 'deliverables',
      title: 'Key Engineering Deliverables',
      type: 'array'
    })
  ]
});
