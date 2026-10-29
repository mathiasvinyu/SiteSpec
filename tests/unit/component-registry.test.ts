import { describe, it, expect } from 'vitest';
import { lookupRegistryComponent, COMPONENT_REGISTRY } from '../../packages/astro-generator/src/registry/index.js';

describe('User Story 4: Component Registry', () => {
  it('correctly looks up all canonical v1 component types', () => {
    const hero = lookupRegistryComponent('hero-banner');
    expect(hero).toBeDefined();
    expect(hero?.componentName).toBe('Hero');
    expect(hero?.templateFileName).toBe('Hero.astro');

    const featureGrid = lookupRegistryComponent('feature-grid');
    expect(featureGrid?.componentName).toBe('FeatureGrid');

    const testimonials = lookupRegistryComponent('testimonial-showcase');
    expect(testimonials?.componentName).toBe('Testimonials');

    const cta = lookupRegistryComponent('cta-banner');
    expect(cta?.componentName).toBe('CTA');

    const unknown = lookupRegistryComponent('unknown-widget');
    expect(unknown).toBeNull();
  });
});

