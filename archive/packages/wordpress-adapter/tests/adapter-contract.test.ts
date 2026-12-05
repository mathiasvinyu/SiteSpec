import { describe, it, expect } from 'vitest';
import { WordPressCMSAdapter } from '../src/adapter.js';
import { ContractValidator } from '@sitespec/adapter-validation';

describe('WordPress CMS Adapter Conformance', () => {
  it('satisfies the CMSAdapter contract', () => {
    const adapter = new WordPressCMSAdapter();
    const result = ContractValidator.validate(adapter);
    expect(result.valid).toBe(true);
    expect(result.errors).toEqual([]);
    expect(adapter.category).toBe('cms');
    expect(adapter.capabilities.contentModeling).toBe(true);
  });
});

