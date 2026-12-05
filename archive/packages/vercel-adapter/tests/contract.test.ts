import { describe, it, expect } from 'vitest';
import { VercelDeploymentAdapter } from '../src/adapter.js';
import { ContractValidator } from '@sitespec/adapter-validation';

describe('Vercel Deployment Adapter Contract', () => {
  it('satisfies the DeploymentAdapter contract and capability model', () => {
    const adapter = new VercelDeploymentAdapter();
    const result = ContractValidator.validate(adapter);
    expect(result.valid).toBe(true);
    expect(result.errors).toEqual([]);
    expect(adapter.category).toBe('deployment');
    expect(adapter.capabilities.edgeFunctions).toBe(true);
  });
});

