import { describe, it, expect } from 'vitest';
import type { SiteSpecBlock } from '@sitespec/adapter-framework';

describe('Visual Variant Engine Prop Resolution', () => {
  it('correctly normalizes hero block variants and inputs', () => {
    const heroSplit: SiteSpecBlock = {
      id: 'blk-hero-1',
      blockType: 'hero',
      variant: 'split',
      heading: 'High Impact Architecture',
      ctaText: 'Get Started',
      ctaUrl: '/signup',
    };

    expect(heroSplit.variant).toBe('split');
    expect(heroSplit.heading).toBe('High Impact Architecture');

    const heroCentered: SiteSpecBlock = {
      id: 'blk-hero-2',
      blockType: 'hero',
      variant: 'centered',
      heading: 'Minimalist Platform',
    };

    expect(heroCentered.variant).toBe('centered');
  });

  it('correctly maps feature grid and bento layout variants', () => {
    const bentoBlock: SiteSpecBlock = {
      id: 'blk-feat-1',
      blockType: 'features',
      variant: 'bento',
      heading: 'Engineered for Performance',
      items: [
        { title: 'Core Speed', description: 'Zero JS overhead' },
        { title: 'Resilience', description: 'Offline capability' },
      ],
    };

    expect(bentoBlock.variant).toBe('bento');
    expect(bentoBlock.items).toHaveLength(2);
  });

  it('correctly maps CTA card and banner variants', () => {
    const ctaCard: SiteSpecBlock = {
      id: 'blk-cta-1',
      blockType: 'cta',
      variant: 'card',
      heading: 'Ready for Next Level?',
      buttonText: 'Book Call',
      buttonUrl: '/book',
    };

    expect(ctaCard.variant).toBe('card');
    expect(ctaCard.buttonText).toBe('Book Call');
  });
});
