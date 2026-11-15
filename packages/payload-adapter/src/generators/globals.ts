export interface SiteSettingsOptions {
  businessName: string;
  tagline?: string;
  contactEmail?: string;
  phone?: string;
  address?: string;
}

export interface NavigationOptions {
  headerMenu?: Array<{ label: string; href: string; isButton?: boolean }>;
  footerColumns?: Array<{ title: string; links: Array<{ label: string; href: string }> }>;
  copyrightText?: string;
}

export function compileSiteSettingsGlobal(options: SiteSettingsOptions): string {
  return `import type { GlobalConfig } from 'payload';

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
      defaultValue: '${(options.businessName || 'SiteSpec').replace(/'/g, "\\'")}'
    },
    {
      name: 'tagline',
      type: 'text',
      defaultValue: '${(options.tagline || '').replace(/'/g, "\\'")}'
    },
    {
      name: 'contactEmail',
      type: 'email',
      defaultValue: '${(options.contactEmail || '').replace(/'/g, "\\'")}'
    },
    {
      name: 'phone',
      type: 'text',
      defaultValue: '${(options.phone || '').replace(/'/g, "\\'")}'
    },
    {
      name: 'address',
      type: 'textarea',
      defaultValue: '${(options.address || '').replace(/'/g, "\\'")}'
    }
  ]
};
`;
}

export function compileNavigationGlobal(options: NavigationOptions): string {
  const headerDefaults = JSON.stringify(options.headerMenu || [
    { label: 'Home', href: '/' },
    { label: 'Services', href: '/#services' },
    { label: 'Contact', href: '/#contact', isButton: true }
  ], null, 2);

  const footerDefaults = JSON.stringify(options.footerColumns || [
    {
      title: 'Company',
      links: [
        { label: 'About', href: '/#about' },
        { label: 'Services', href: '/#services' }
      ]
    }
  ], null, 2);

  return `import type { GlobalConfig } from 'payload';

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
      defaultValue: ${headerDefaults},
      fields: [
        { name: 'label', type: 'text', required: true },
        { name: 'href', type: 'text', required: true },
        { name: 'isButton', type: 'checkbox', defaultValue: false }
      ]
    },
    {
      name: 'footerColumns',
      type: 'array',
      defaultValue: ${footerDefaults},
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
      defaultValue: '${(options.copyrightText || '© All rights reserved.').replace(/'/g, "\\'")}'
    }
  ]
};
`;
}
