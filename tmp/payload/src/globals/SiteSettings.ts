import type { GlobalConfig } from 'payload';

export const SiteSettingsGlobal: GlobalConfig = {
  slug: 'site-settings',
  label: 'Site Settings',
  access: {
    read: () => true
  },
  fields: [
    {
      name: 'businessName',
      type: 'text',
      required: true,
      defaultValue: 'Veridian Peak Advisory'
    },
    {
      name: 'tagline',
      type: 'text',
      defaultValue: 'Engineering Net-Zero Industrial Resilience'
    },
    {
      name: 'contactEmail',
      type: 'email',
      defaultValue: ''
    },
    {
      name: 'phone',
      type: 'text',
      defaultValue: ''
    },
    {
      name: 'address',
      type: 'textarea',
      defaultValue: ''
    }
  ]
};
