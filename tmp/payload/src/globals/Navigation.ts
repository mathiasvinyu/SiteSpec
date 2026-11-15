import type { GlobalConfig } from 'payload';

export const NavigationGlobal: GlobalConfig = {
  slug: 'navigation',
  label: 'Navigation Menus',
  access: {
    read: () => true
  },
  fields: [
    {
      name: 'headerMenu',
      type: 'array',
      defaultValue: [
  {
    "label": "Home",
    "href": "/"
  },
  {
    "label": "Services",
    "href": "/#services"
  },
  {
    "label": "Contact",
    "href": "/#contact",
    "isButton": true
  }
],
      fields: [
        { name: 'label', type: 'text', required: true },
        { name: 'href', type: 'text', required: true },
        { name: 'isButton', type: 'checkbox', defaultValue: false }
      ]
    },
    {
      name: 'footerColumns',
      type: 'array',
      defaultValue: [
  {
    "title": "Company",
    "links": [
      {
        "label": "About",
        "href": "/#about"
      },
      {
        "label": "Services",
        "href": "/#services"
      }
    ]
  }
],
      fields: [
        { name: 'title', type: 'text', required: true },
        {
          name: 'links',
          type: 'array',
          fields: [
            { name: 'label', type: 'text', required: true },
            { name: 'href', type: 'text', required: true }
          ]
        }
      ]
    },
    {
      name: 'copyrightText',
      type: 'text',
      defaultValue: '© 2026 Veridian Peak Advisory. All rights reserved.'
    }
  ]
};
