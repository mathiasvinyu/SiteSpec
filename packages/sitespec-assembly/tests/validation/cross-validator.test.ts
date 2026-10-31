import { describe, it, expect } from 'vitest';
import { CrossValidator } from '../../src/validation/cross-validator.js';
import { createValidBundleFixture } from '../fixtures/blueprint-bundle.fixture.js';

describe('CrossValidator (US2)', () => {
  it('should pass on a valid synchronized BlueprintBundle', () => {
    const bundle = createValidBundleFixture();
    const validator = new CrossValidator();
    const result = validator.validate(bundle);

    expect(result.valid).toBe(true);
    expect(result.diagnostics).toHaveLength(0);
    expect(result.stats.pagesChecked).toBe(2);
    expect(result.stats.entitiesChecked).toBe(1);
  });

  it('should detect dangling entity references when a section binds an unknown entity', () => {
    const bundle = createValidBundleFixture();
    bundle.architectureBlueprint.pages[0].sectionPlans[0].dataBinding = {
      contentType: 'non-existent-entity',
    };

    const validator = new CrossValidator();
    const result = validator.validate(bundle);

    expect(result.valid).toBe(false);
    const danglingErr = result.diagnostics.find((d) => d.code === 'ERR_DANGLING_ENTITY_REF');
    expect(danglingErr).toBeDefined();
    expect(danglingErr?.message).toContain('non-existent-entity');
  });

  it('should detect duplicate route path collisions between pages', () => {
    const bundle = createValidBundleFixture();
    bundle.architectureBlueprint.pages.push({
      id: 'page-duplicate',
      title: 'Home Duplicate',
      slug: '',
      path: '/',
      archetype: 'home',
      descriptionIntent: 'Another home page collision',
      targetPersonaIds: [],
      sectionPlans: [],
    });

    const validator = new CrossValidator();
    const result = validator.validate(bundle);

    expect(result.valid).toBe(false);
    const collisionErr = result.diagnostics.find((d) => d.code === 'ERR_ROUTE_COLLISION');
    expect(collisionErr).toBeDefined();
    expect(collisionErr?.message).toContain("Route path collision: '/'");
  });

  it('should detect invalid navigation item targets', () => {
    const bundle = createValidBundleFixture();
    bundle.architectureBlueprint.navigation.primary.items[0].targetId = 'unknown-page-id';

    const validator = new CrossValidator();
    const result = validator.validate(bundle);

    expect(result.valid).toBe(false);
    const navErr = result.diagnostics.find((d) => d.code === 'ERR_INVALID_NAV_TARGET');
    expect(navErr).toBeDefined();
    expect(navErr?.message).toContain('unknown-page-id');
  });
});

