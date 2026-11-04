import { describe, it, expect } from 'vitest';
import { PayloadCMSAdapter } from '../src/adapter.js';
import { ContractValidator } from '@sitespec/adapter-validation';

describe('Payload CMS Adapter Contract', () => {
  it('satisfies the CMSAdapter contract and capabilities', () => {
    const adapter = new PayloadCMSAdapter();
    const result = ContractValidator.validate(adapter);
    expect(result.valid).toBe(true);
    expect(result.errors).toEqual([]);
    expect(adapter.category).toBe('cms');
    expect(adapter.capabilities.mediaHandling).toBe(true);
  });
});

