import { describe, it, expect } from 'vitest';
import {
  getBlockCatalog,
  getBlockDefinition,
  getBlocksByCategory,
  getBlockSampleData,
} from '../src/index.js';

describe('@sitespec/pattern-library Block Catalog', () => {
  it('registers all 10 core block categories', () => {
    const catalog = getBlockCatalog();
    expect(catalog.length).toBeGreaterThanOrEqual(10);

    const categories = new Set(catalog.map((b) => b.category));
    expect(categories.has('hero')).toBe(true);
    expect(categories.has('features')).toBe(true);
    expect(categories.has('pricing')).toBe(true);
    expect(categories.has('testimonials')).toBe(true);
    expect(categories.has('cta')).toBe(true);
    expect(categories.has('team')).toBe(true);
    expect(categories.has('faq')).toBe(true);
    expect(categories.has('process')).toBe(true);
    expect(categories.has('social-proof')).toBe(true);
    expect(categories.has('rich-text')).toBe(true);
  });

  it('retrieves block definition by slug with fields and variants', () => {
    const hero = getBlockDefinition('hero');
    expect(hero).toBeDefined();
    expect(hero?.slug).toBe('hero');
    expect(hero?.variants.length).toBeGreaterThanOrEqual(2);

    const defaultVariant = hero?.variants.find((v) => v.isDefault);
    expect(defaultVariant?.value).toBe('split');
  });

  it('filters blocks by category', () => {
    const pricingBlocks = getBlocksByCategory('pricing');
    expect(pricingBlocks.length).toBe(1);
    expect(pricingBlocks[0].slug).toBe('pricing');
  });

  it('generates high quality sample data for blocks', () => {
    const heroSample = getBlockSampleData('hero', 'split');
    expect(heroSample).toBeDefined();
    expect(heroSample?.blockType).toBe('hero');
    expect(heroSample?.variant).toBe('split');
    expect(heroSample?.heading).toBeTruthy();
    expect(heroSample?.id).toMatch(/^blk-hero-/);

    const pricingSample = getBlockSampleData('pricing');
    expect(pricingSample).toBeDefined();
    expect(pricingSample?.tiers).toBeInstanceOf(Array);
    expect(pricingSample?.tiers.length).toBeGreaterThanOrEqual(2);
  });
});
