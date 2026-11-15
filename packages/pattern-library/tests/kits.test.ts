import { describe, it, expect } from 'vitest';
import { listStarterKits, getStarterKit } from '../src/index.js';

describe('SiteSpec Starter Kits & Pre-Assembled Blueprints', () => {
  it('lists all available starter kit summaries', () => {
    const kits = listStarterKits();
    expect(kits.length).toBeGreaterThanOrEqual(2);

    const ids = kits.map((k) => k.id);
    expect(ids).toContain('b2b-saas');
    expect(ids).toContain('professional-services');

    const saasSummary = kits.find((k) => k.id === 'b2b-saas');
    expect(saasSummary?.pageCount).toBe(4);
  });

  it('retrieves the B2B SaaS starter kit with full pages and blocks', () => {
    const kit = getStarterKit('b2b-saas');
    expect(kit).toBeDefined();
    expect(kit?.name).toBe('B2B SaaS & Tech Venture');
    expect(kit?.tokens.colors.primary).toBe('#4f46e5');

    const homePage = kit?.pages.find((p) => p.slug === 'home');
    expect(homePage).toBeDefined();
    expect(homePage?.blocks.length).toBeGreaterThanOrEqual(5);

    const blockTypes = homePage?.blocks.map((b) => b.blockType);
    expect(blockTypes).toContain('hero');
    expect(blockTypes).toContain('features');
    expect(blockTypes).toContain('pricing');
    expect(blockTypes).toContain('cta');
  });

  it('retrieves the Professional Services starter kit with authority styling and practice pages', () => {
    const kit = getStarterKit('professional-services');
    expect(kit).toBeDefined();
    expect(kit?.name).toBe('Professional Services & Advisory');
    expect(kit?.tokens.colors.primary).toBe('#0f172a');
    expect(kit?.tokens.fonts?.heading).toContain('Merriweather');

    const servicesPage = kit?.pages.find((p) => p.slug === 'services');
    expect(servicesPage).toBeDefined();
    expect(servicesPage?.blocks.length).toBeGreaterThanOrEqual(2);
  });

  it('returns undefined for nonexistent starter kit', () => {
    expect(getStarterKit('nonexistent-kit')).toBeUndefined();
  });
});
