import type { GlobalSettingsDefinition } from '@sitespec/content-blueprint';

export interface GlobalSettingsPlanningInput {
  companyName?: string;
  tagline?: string;
  email?: string;
  phone?: string;
  locations?: Array<{
    name: string;
    street: string;
    city: string;
    state: string;
    postalCode: string;
    country: string;
  }>;
  socials?: Array<{
    platform: string;
    url: string;
  }>;
}

export class GlobalSettingsPlanner {
  public planGlobalSettings(input: GlobalSettingsPlanningInput): GlobalSettingsDefinition {
    const companyName = input.companyName || 'Business Enterprise';
    const primaryEmail = input.email || 'info@company.com';
    const primaryPhone = input.phone || '+1-800-555-0199';

    return {
      company_profile: {
        legal_name: companyName,
        trading_name: companyName,
        tagline: input.tagline || 'Excellence and Innovation',
      },
      contact_channels: {
        primary_email: primaryEmail,
        primary_phone: primaryPhone,
      },
      social_profiles: (input.socials || []).map((s) => ({
        platform: s.platform,
        url: s.url,
      })),
      operating_locations: (input.locations || []).map((loc, idx) => ({
        location_id: `loc_${idx + 1}`,
        name: loc.name,
        address: {
          street: loc.street,
          city: loc.city,
          state_or_province: loc.state,
          postal_code: loc.postalCode,
          country: loc.country,
        },
      })),
      seo_defaults: {
        meta_title_template: `%s | ${companyName}`,
        meta_description: `${companyName} delivers industry-leading solutions and trusted client partnerships.`,
        twitter_card_type: 'summary_large_image',
      },
    };
  }
}

