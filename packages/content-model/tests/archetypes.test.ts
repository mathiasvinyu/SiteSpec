import { describe, it, expect } from 'vitest';
import { ArchetypeRegistry } from '../src/archetypes/index.js';

describe('Archetypes Registry', () => {
  it('has professional services and healthcare defined', () => {
    expect(ArchetypeRegistry.professional_services).toBeDefined();
    expect(ArchetypeRegistry.healthcare).toBeDefined();
    expect(ArchetypeRegistry.professional_services.defaultEntities.length).toBeGreaterThanOrEqual(4);
  });
});

