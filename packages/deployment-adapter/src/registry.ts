import { DeploymentAdapter } from './types.js';

export class DeploymentAdapterRegistry {
  private adapters = new Map<string, DeploymentAdapter>();

  register(adapter: DeploymentAdapter): void {
    if (this.adapters.has(adapter.providerId)) {
      throw new Error(`Deployment adapter already registered for provider: ${adapter.providerId}`);
    }
    this.adapters.set(adapter.providerId, adapter);
  }

  get(providerId: string): DeploymentAdapter | undefined {
    return this.adapters.get(providerId);
  }

  has(providerId: string): boolean {
    return this.adapters.has(providerId);
  }

  list(): string[] {
    return Array.from(this.adapters.keys());
  }

  clear(): void {
    this.adapters.clear();
  }
}

export const defaultDeploymentRegistry = new DeploymentAdapterRegistry();

