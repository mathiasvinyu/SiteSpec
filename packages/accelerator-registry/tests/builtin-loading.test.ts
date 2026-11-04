import { describe, it, expect } from 'vitest';
import { AcceleratorRegistry } from '../src/registry.js';
import { BUILTIN_ACCELERATORS } from '@sitespec/industry-models';

describe('Builtin Reference Accelerators Loading (US3)', () => {
  it('loads and validates all 8 core industry accelerators', async () => {
    const registry = new AcceleratorRegistry();

    expect(BUILTIN_ACCELERATORS.length).toBe(8);

    for (const acc of BUILTIN_ACCELERATORS) {
      const result = await registry.register(acc);
      expect(result.valid).toBe(true);
      expect(result.diagnostics.length).toBe(0);

      const resolved = await registry.resolve(acc.id);
      expect(resolved.id).toBe(acc.id);
      expect(resolved.scope).toBe('core');
      expect(resolved.architecture.pages.length).toBeGreaterThan(0);
      expect(resolved.content.entities.length).toBeGreaterThan(0);
    }

    const all = await registry.list();
    expect(all.length).toBe(8);
  });
});

