import { defineType, defineField } from 'sanity';

export const team-memberSchema = defineType({
  name: 'team-member',
  title: 'Team Member',
  type: 'document',
  fields: [
    defineField({
      name: 'fullName',
      title: 'Full Name',
      type: 'string'
    }),
    defineField({
      name: 'roleTitle',
      title: 'Role / Partner Title',
      type: 'string'
    }),
    defineField({
      name: 'credentials',
      title: 'Chartered Credentials',
      type: 'string'
    }),
    defineField({
      name: 'bio',
      title: 'Professional Biography',
      type: 'text'
    }),
    defineField({
      name: 'linkedinUrl',
      title: 'LinkedIn Profile URL',
      type: 'string'
    }),
    defineField({
      name: 'seniorityOrder',
      title: 'Display Order',
      type: 'number'
    })
  ]
});
