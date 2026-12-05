import { describe, it, expect } from 'vitest';
import { NextJsFrontendAdapter } from '../src/adapter.js';
import { ContractValidator } from '@sitespec/adapter-validation';

describe('Next.js Frontend Adapter Contract', () => {
  it('strictly satisfies the FrontendAdapter contract and capability model', () => {
    const adapter = new NextJsFrontendAdapter();
    const result = ContractValidator.validate(adapter);
    expect(result.valid).toBe(true);
    expect(result.errors).toEqual([]);
    expect(adapter.category).toBe('frontend');
    expect(adapter.capabilities.isr).toBe(true);
    expect(adapter.capabilities.apiRoutes).toBe(true);
  });
});

