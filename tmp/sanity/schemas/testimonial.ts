import { defineType, defineField } from 'sanity';

export const testimonialSchema = defineType({
  name: 'testimonial',
  title: 'Testimonial',
  type: 'document',
  fields: [
    defineField({
      name: 'quote',
      title: 'Client Quote',
      type: 'text'
    }),
    defineField({
      name: 'authorName',
      title: 'Author Name',
      type: 'string'
    }),
    defineField({
      name: 'authorRole',
      title: 'Author Role',
      type: 'string'
    }),
    defineField({
      name: 'companyName',
      title: 'Company Name',
      type: 'string'
    }),
    defineField({
      name: 'verifiedDate',
      title: 'Verification Date',
      type: 'date'
    }),
    defineField({
      name: 'featured',
      title: 'Featured Quote',
      type: 'boolean'
    })
  ]
});
