import { describe, it, expect } from 'vitest';
import { GlobalSettingsPlanner } from '../src/engines/global-settings-planner.js';
import { ContentReusePlanner } from '../src/engines/reuse-planner.js';
import type { ContentEntity } from '@sitespec/content-blueprint';

describe('GlobalSettingsPlanner and ContentReusePlanner', () => {
  const globalPlanner = new GlobalSettingsPlanner();
  const reusePlanner = new ContentReusePlanner();

  it('plans global settings with defaults and provided company data', () => {
    const settings = globalPlanner.planGlobalSettings({
      companyName: 'Apex Law',
      email: 'contact@apexlaw.com',
      phone: '+1-555-1234',
    });

    expect(settings.company_profile.legal_name).toBe('Apex Law');
    expect(settings.contact_channels.primary_email).toBe('contact@apexlaw.com');
    expect(settings.seo_defaults.meta_title_template).toContain('Apex Law');
  });

  it('detects recurring sections and flags them as reusable blocks', () => {
    const entities: ContentEntity[] = [
      {
        name: 'faq',
        display_name: 'FAQ',
        plural_name: 'FAQs',
        description: 'FAQs',
        is_reusable: true,
        primary_field: 'question',
        fields: [{ key: 'question', label: 'Question', field_type: 'string', is_required: true }],
        derived_from: 'architecture_section',
      },
    ];

    const pages = [
      { pagePath: '/', sectionIntents: ['hero', 'faq', 'cta'] },
      { pagePath: '/services', sectionIntents: ['services_grid', 'faq', 'cta'] },
    ];

    const reusable = reusePlanner.planReusableContent(entities, pages);
    const blockIds = reusable.map((r) => r.block_id);

    expect(blockIds).toContain('reusable_faq');
    expect(blockIds).toContain('reusable_cta');

    const faqBlock = reusable.find((r) => r.block_id === 'reusable_faq')!;
    expect(faqBlock.bound_entity).toBe('faq');
    expect(faqBlock.used_on_pages).toEqual(['/', '/services']);
  });
});

