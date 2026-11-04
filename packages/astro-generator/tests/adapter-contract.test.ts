import { describe, it, expect } from 'vitest';
import { AstroFrontendAdapter } from '../src/adapter.js';
import { ContractValidator } from '@sitespec/adapter-validation';

describe('Astro Frontend Adapter Conformance', () => {
  it('satisfies the FrontendAdapter contract', () => {
    const adapter = new AstroFrontendAdapter();
    const result = ContractValidator.validate(adapter);
    expect(result.valid).toBe(true);
    expect(result.errors).toEqual([]);
    expect(adapter.category).toBe('frontend');
    expect(adapter.capabilities.staticGeneration).toBe(true);
  });
});

