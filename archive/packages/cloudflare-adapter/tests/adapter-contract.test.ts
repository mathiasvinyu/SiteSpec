import { describe, it, expect } from 'vitest';
import { CloudflareDeploymentAdapter } from '../src/adapter.js';
import { ContractValidator } from '@sitespec/adapter-validation';

describe('Cloudflare Deployment Adapter Conformance', () => {
  it('satisfies the DeploymentAdapter contract', () => {
    const adapter = new CloudflareDeploymentAdapter();
    const result = ContractValidator.validate(adapter);
    expect(result.valid).toBe(true);
    expect(result.errors).toEqual([]);
    expect(adapter.category).toBe('deployment');
    expect(adapter.capabilities.staticHosting).toBe(true);
  });
});

