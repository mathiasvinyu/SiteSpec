import { describe, it, expect } from 'vitest';
import { ContentModelEngine } from '../src/engines/content-model-engine.js';
import { ContentBlueprintValidator } from '@sitespec/content-blueprint';
import sampleProfile from './fixtures/sample-business-profile.json';
import sampleArchitecture from './fixtures/sample-architecture-blueprint.json';

describe('ContentModelEngine End-to-End', () => {
  const engine = new ContentModelEngine();
  const validator = new ContentBlueprintValidator();

  it('generates a 100% valid ContentModelBlueprint from fixtures', () => {
    const blueprint = engine.generate({
      businessProfile: sampleProfile,
      architectureBlueprint: sampleArchitecture,
    });

    // Check high level structure
    expect(blueprint.status).toBe('draft');
    expect(blueprint.entities.length).toBeGreaterThanOrEqual(4);
    expect(blueprint.relationships.length).toBeGreaterThanOrEqual(2);
    expect(blueprint.taxonomies.length).toBeGreaterThanOrEqual(1);
    expect(blueprint.reusable_content.length).toBeGreaterThanOrEqual(1);

    // Validate using two-tier validator
    const validation = validator.validate(blueprint);
    expect(validation.isValid).toBe(true);
    expect(validation.errors).toHaveLength(0);
  });
});

