import { describe, it, expect } from 'vitest';
import { NetlifyDeploymentAdapter } from '../src/adapter.js';
import { ContractValidator } from '@sitespec/adapter-validation';

describe('Netlify Deployment Adapter Contract', () => {
  it('satisfies the DeploymentAdapter contract and capability model', () => {
    const adapter = new NetlifyDeploymentAdapter();
    const result = ContractValidator.validate(adapter);
    expect(result.valid).toBe(true);
    expect(result.errors).toEqual([]);
    expect(adapter.category).toBe('deployment');
    expect(adapter.capabilities.staticHosting).toBe(true);
  });
});

