import { defineType, defineField } from 'sanity';

export const locationSchema = defineType({
  name: 'location',
  title: 'Office Location',
  type: 'document',
  fields: [
    defineField({
      name: 'city',
      title: 'City Name',
      type: 'string'
    }),
    defineField({
      name: 'country',
      title: 'Country',
      type: 'string'
    }),
    defineField({
      name: 'address',
      title: 'Street Address & Coordinates',
      type: 'string'
    }),
    defineField({
      name: 'phone',
      title: 'Direct Office Phone',
      type: 'string'
    }),
    defineField({
      name: 'email',
      title: 'Regional Email',
      type: 'string'
    })
  ]
});
