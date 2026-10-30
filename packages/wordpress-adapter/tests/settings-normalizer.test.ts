import { describe, it, expect } from 'vitest';
import { normalizeSettings } from '../src/normalizer/settings.js';
import { renderSettingsPhp } from '../src/renderers/php/settings.js';
import { createProvenanceMetadata } from '../src/utils/provenance.js';

describe('User Story 3: Global Settings Normalization & Rendering', () => {
  const sampleSite = {
    name: 'Veridian Peak Advisory',
    tagline: 'Strategic advisory for digital enterprises',
    locale: 'en_US',
    business: {
      legalName: 'Veridian Peak Advisory LLC',
      foundingYear: 2018
    },
    locations: [
      { name: 'HQ', city: 'Zurich', country: 'Switzerland' }
    ],
    socialLinks: {
      linkedin: 'https://linkedin.com/company/veridian'
    }
  };

  it('normalizes core options and structured custom settings without ACF', () => {
    const settingsDef = normalizeSettings(sampleSite);
    expect(settingsDef.coreOptions.blogname).toBe('Veridian Peak Advisory');
    expect(settingsDef.coreOptions.wplang).toBe('en_US');
    expect(settingsDef.settings).toHaveLength(3);

    const businessSetting = settingsDef.settings.find(s => s.name === 'sitespec_business_info');
    expect(businessSetting).toBeDefined();
    expect(businessSetting?.type).toBe('object');
    expect(businessSetting?.showInRest.schema).toBeDefined();
  });

  it('renders PHP register_setting code with schemas and defaults', () => {
    const settingsDef = normalizeSettings(sampleSite);
    const provenance = createProvenanceMetadata('test-spec', '1.0.0', {});
    const php = renderSettingsPhp(settingsDef, provenance);

    expect(php).toContain("register_setting('sitespec_settings', 'sitespec_business_info'");
    expect(php).toContain("update_option('blogname', 'Veridian Peak Advisory')");
    expect(php).toContain("'show_in_rest'      => [");
  });
});

