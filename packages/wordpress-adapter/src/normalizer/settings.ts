import type { SettingsDefinition, RegisteredOptionDefinition, WordPressAdapterOptions } from '../types.js';

export function normalizeSettings(
  site: any = {},
  options?: WordPressAdapterOptions
): SettingsDefinition {
  const coreOptions = {
    blogname: site.name || 'SiteSpec Generated Site',
    blogdescription: site.tagline || '',
    wplang: site.locale || 'en_US'
  };

  const groupName = options?.prefix ? `${options.prefix}_settings` : 'sitespec_settings';
  const registeredOptions: RegisteredOptionDefinition[] = [];

  // Register structured business info option if present
  if (site.business || site.company) {
    const businessData = site.business || site.company;
    registeredOptions.push({
      name: options?.prefix ? `${options.prefix}_business_info` : 'sitespec_business_info',
      type: 'object',
      description: 'Site business and organization details',
      showInRest: {
        schema: {
          type: 'object',
          properties: {
            legalName: { type: 'string' },
            foundingYear: { type: 'integer' },
            taxId: { type: 'string' },
            contact: {
              type: 'object',
              properties: {
                email: { type: 'string' },
                phone: { type: 'string' }
              }
            }
          }
        }
      },
      defaultValue: businessData
    });
  }

  // Register locations if present
  if (site.locations && Array.isArray(site.locations)) {
    registeredOptions.push({
      name: options?.prefix ? `${options.prefix}_locations` : 'sitespec_locations',
      type: 'array',
      description: 'Physical locations and offices',
      showInRest: {
        schema: {
          type: 'array',
          items: {
            type: 'object',
            properties: {
              name: { type: 'string' },
              city: { type: 'string' },
              address: { type: 'string' },
              country: { type: 'string' }
            }
          }
        }
      },
      defaultValue: site.locations
    });
  }

  // Register social links if present
  if (site.socialLinks || site.social) {
    const socialData = site.socialLinks || site.social;
    registeredOptions.push({
      name: options?.prefix ? `${options.prefix}_social_links` : 'sitespec_social_links',
      type: 'object',
      description: 'Brand social media channels',
      showInRest: {
        schema: {
          type: 'object',
          properties: {
            linkedin: { type: 'string' },
            twitter: { type: 'string' },
            github: { type: 'string' },
            facebook: { type: 'string' }
          }
        }
      },
      defaultValue: socialData
    });
  }

  return {
    coreOptions,
    globalSettingsGroup: groupName,
    settings: registeredOptions
  };
}

