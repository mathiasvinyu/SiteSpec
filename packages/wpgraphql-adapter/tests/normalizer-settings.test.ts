import { describe, it, expect } from 'vitest';
import { normalizeSettings } from '../src/normalizer/settings.js';

describe('normalizeSettings', () => {
  it('normalizes global business and site settings to GraphQLSettingsExposure', () => {
    const spec = {
      site: {
        name: 'Acme Corp',
        tagline: 'Leading widget makers'
      },
      settings: {
        contact: {
          email: 'hello@acme.com',
          phone: '+1 555 0100'
        },
        social: {
          twitter: 'https://twitter.com/acme'
        }
      }
    };

    const exposure = normalizeSettings(spec as any);
    expect(exposure).toBeDefined();
    expect(exposure?.queryFieldName).toBe('siteSettings');
    expect(exposure?.typeName).toBe('SiteSettings');
    expect(exposure?.fields.length).toBeGreaterThan(0);

    const emailField = exposure?.fields.find(f => f.fieldName === 'contactEmail');
    expect(emailField).toBeDefined();
    expect(emailField?.type).toBe('String');
  });
});

