import { describe, it, expect, beforeEach } from 'vitest';
import { AcceleratorRegistry } from '../src/registry.js';
import { MemoryRegistryBackend } from '../src/memory-backend.js';
import { VeterinaryClinicAccelerator, AccountingFirmAccelerator } from '@sitespec/industry-models';

describe('AcceleratorRegistry', () => {
  let registry: AcceleratorRegistry;

  beforeEach(() => {
    registry = new AcceleratorRegistry(new MemoryRegistryBackend());
  });

  it('registers and resolves accelerators', async () => {
    const regResult = await registry.register(VeterinaryClinicAccelerator);
    expect(regResult.valid).toBe(true);

    const resolved = await registry.resolve('core:veterinary-clinic');
    expect(resolved.id).toBe('core:veterinary-clinic');
    expect(resolved.name).toBe('Veterinary Clinic Accelerator');
  });

  it('searches accelerators by industry and query', async () => {
    await registry.register(VeterinaryClinicAccelerator);
    await registry.register(AccountingFirmAccelerator);

    const vetMatches = await registry.search({ industry: ['veterinary'] });
    expect(vetMatches.length).toBe(1);
    expect(vetMatches[0].id).toBe('core:veterinary-clinic');

    const cpaMatches = await registry.search({ query: 'CPA' });
    expect(cpaMatches.length).toBe(1);
    expect(cpaMatches[0].id).toBe('core:accounting-firm');
  });

  it('rejects malformed accelerator packages upon registration', async () => {
    const malformed = {
      id: 'bad',
      name: 'Bad'
    } as any;

    const res = await registry.register(malformed);
    expect(res.valid).toBe(false);
    expect(res.diagnostics.length).toBeGreaterThan(0);
  });
});

