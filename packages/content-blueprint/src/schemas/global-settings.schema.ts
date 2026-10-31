import { z } from 'zod';

export const CompanyProfileSettingsSchema = z.object({
  legal_name: z.string().min(1),
  trading_name: z.string().optional(),
  registration_number: z.string().optional(),
  tax_id: z.string().optional(),
  founded_year: z.number().int().optional(),
  tagline: z.string().optional(),
  description: z.string().optional(),
});

export const ContactChannelSettingsSchema = z.object({
  primary_email: z.string().email(),
  support_email: z.string().email().optional(),
  primary_phone: z.string().min(1),
  toll_free_phone: z.string().optional(),
  emergency_phone: z.string().optional(),
});

export const SocialProfileSettingsSchema = z.object({
  platform: z.string().min(1),
  url: z.string().url(),
  handle: z.string().optional(),
});

export const OperatingHoursSchema = z.object({
  days: z.string().min(1),
  hours: z.string().min(1),
});

export const PhysicalAddressSchema = z.object({
  street: z.string().min(1),
  suite_or_unit: z.string().optional(),
  city: z.string().min(1),
  state_or_province: z.string().min(1),
  postal_code: z.string().min(1),
  country: z.string().min(1),
});

export const LocationSettingsSchema = z.object({
  location_id: z.string().min(1),
  name: z.string().min(1),
  address: PhysicalAddressSchema,
  phone: z.string().optional(),
  email: z.string().email().optional(),
  operating_hours: z.array(OperatingHoursSchema).optional(),
  timezone: z.string().optional(),
});

export const SeoDefaultSettingsSchema = z.object({
  meta_title_template: z.string().min(1),
  meta_description: z.string().min(1),
  canonical_base_url: z.string().url().optional(),
  fallback_og_image: z.string().optional(),
  twitter_card_type: z.enum(['summary', 'summary_large_image']).default('summary_large_image'),
});

export const GlobalSettingsDefinitionSchema = z.object({
  company_profile: CompanyProfileSettingsSchema,
  contact_channels: ContactChannelSettingsSchema,
  social_profiles: z.array(SocialProfileSettingsSchema).default([]),
  operating_locations: z.array(LocationSettingsSchema).default([]),
  seo_defaults: SeoDefaultSettingsSchema,
});

export type GlobalSettingsDefinition = z.infer<typeof GlobalSettingsDefinitionSchema>;

