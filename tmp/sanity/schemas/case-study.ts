import { defineType, defineField } from 'sanity';

export const case-studySchema = defineType({
  name: 'case-study',
  title: 'Case Study',
  type: 'document',
  fields: [
    defineField({
      name: 'title',
      title: 'Project Title',
      type: 'string'
    }),
    defineField({
      name: 'slug',
      title: 'URL Slug',
      type: 'string'
    }),
    defineField({
      name: 'clientName',
      title: 'Client Descriptor',
      type: 'string'
    }),
    defineField({
      name: 'publishedDate',
      title: 'Completion Date',
      type: 'date'
    }),
    defineField({
      name: 'challenge',
      title: 'Operational Challenge',
      type: 'array'
    }),
    defineField({
      name: 'solution',
      title: 'Engineered Solution',
      type: 'array'
    }),
    defineField({
      name: 'featured',
      title: 'Featured Case Study',
      type: 'boolean'
    }),
    defineField({
      name: 'impactMetrics',
      title: 'Verified Impact Metrics',
      type: 'array'
    })
  ]
});
