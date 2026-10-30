import { describe, it, expect, beforeEach } from 'vitest';
import { DeploymentAdapterRegistry } from '../src/registry.js';
import { DeploymentAdapter, EnvironmentConfig, DeploymentInput, DeploymentResult } from '../src/types.js';

class MockAdapter implements DeploymentAdapter {
  readonly providerId = 'mock-provider';
  readonly providerName = 'Mock Provider';

  async validateConfig(_config: EnvironmentConfig) {
    return { valid: true, errors: [] };
  }

  async deploy(input: DeploymentInput): Promise<DeploymentResult> {
    return {
      deploymentId: 'dep-123',
      provider: this.providerId,
      url: 'https://mock.example.com',
      status: 'deployed',
      deployedAt: new Date().toISOString(),
    };
  }
}

describe('DeploymentAdapterRegistry', () => {
  let registry: DeploymentAdapterRegistry;

  beforeEach(() => {
    registry = new DeploymentAdapterRegistry();
  });

  it('registers and retrieves adapter', () => {
    const adapter = new MockAdapter();
    registry.register(adapter);

    expect(registry.has('mock-provider')).toBe(true);
    expect(registry.get('mock-provider')).toBe(adapter);
    expect(registry.list()).toEqual(['mock-provider']);
  });

  it('throws on duplicate registration', () => {
    const adapter = new MockAdapter();
    registry.register(adapter);
    expect(() => registry.register(adapter)).toThrow(/already registered/);
  });
});

