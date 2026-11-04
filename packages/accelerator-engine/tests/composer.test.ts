import { describe, it, expect } from 'vitest';
import { AcceleratorComposer } from '../src/composer.js';
import { AccountingFirmAccelerator } from '@sitespec/industry-models';

describe('AcceleratorComposer (US2 Composition)', () => {
  it('deterministically composes base accelerator with company preferences and project overrides', () => {
    const composer = new AcceleratorComposer();

    const preferences = {
      companyName: 'Apex Tax & Advisory',
      toneOfVoice: 'Strategic, Dynamic, High-Growth',
      brandColors: {
        primary: '#047857', // Overrides base #1E3A8A
        accent: '#F59E0B'
      }
    };

    const requirements = {
      projectId: 'apex-tax',
      additionalPages: [
        {
          id: 'p-custom-calc',
          title: 'R&D Tax Credit Calculator',
          slug: '/calculator',
          type: 'utility' as const,
          sections: [{ id: 's-calc', name: 'Calculator Form', type: 'calculator' }]
        }
      ],
      additionalEntities: [
        {
          id: 'tax-guide',
          name: 'Tax Guide',
          singularName: 'Tax Guide',
          pluralName: 'Tax Guides',
          slug: 'tax-guides',
          fields: [{ name: 'year', label: 'Tax Year', type: 'number' as const, required: true }]
        }
      ],
      excludedPageIds: ['p-insights']
    };

    const composed = composer.compose([AccountingFirmAccelerator], preferences, requirements);

    expect(composed.projectId).toBe('apex-tax');
    expect(composed.discovery.companyName).toBe('Apex Tax & Advisory');

    // Design Overrides
    expect(composed.design.palette.primary).toBe('#047857');

    // Page Addition & Exclusion
    expect(composed.architecture.pages.some(p => p.slug === '/calculator')).toBe(true);
    expect(composed.architecture.pages.some(p => p.slug === '/insights')).toBe(false);

    // Entity Addition
    expect(composed.content.entities.some(e => e.slug === 'tax-guides')).toBe(true);

    // Provenance Verification
    const calcPage = composed.architecture.pages.find(p => p.slug === '/calculator') as any;
    expect(calcPage._provenance.sourceAcceleratorId).toBe('project:override');
    expect(calcPage._provenance.overrideApplied).toBe(true);

    const basePage = composed.architecture.pages.find(p => p.slug === '/') as any;
    expect(basePage._provenance.sourceAcceleratorId).toBe('core:accounting-firm');
  });
});

