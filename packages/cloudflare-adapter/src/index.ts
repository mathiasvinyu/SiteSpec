import { CloudflarePagesAdapter } from './cloudflare-adapter.js';
import { defaultDeploymentRegistry } from '@sitespec/deployment-adapter';

export * from './cloudflare-adapter.js';

export function registerCloudflareAdapter(): CloudflarePagesAdapter {
  const adapter = new CloudflarePagesAdapter();
  if (!defaultDeploymentRegistry.has(adapter.providerId)) {
    defaultDeploymentRegistry.register(adapter);
  }
  return adapter;
}

