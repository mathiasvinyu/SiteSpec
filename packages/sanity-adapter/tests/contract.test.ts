import { describe, it, expect } from 'vitest';
import { SanityCMSAdapter } from '../src/adapter.js';
import { ContractValidator } from '@sitespec/adapter-validation';

describe('Sanity CMS Adapter Contract', () => {
  it('satisfies the CMSAdapter contract and capabilities', () => {
    const adapter = new SanityCMSAdapter();
    const result = ContractValidator.validate(adapter);
    expect(result.valid).toBe(true);
    expect(result.errors).toEqual([]);
    expect(adapter.category).toBe('cms');
    expect(adapter.capabilities.globals).toBe(true);
    expect(adapter.capabilities.relationships).toBe(true);
  });
});

