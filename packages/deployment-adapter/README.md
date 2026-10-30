# @sitespec/deployment-adapter

Abstract deployment interface, environment configuration loader, and provider registry for the SiteSpec platform.

## Architecture

This package isolates the platform core and pipeline from any cloud hosting provider details (satisfying Constitution Principle VIII: Replaceable Adapters, and Principle XII: Vendor Independence).

### Usage

```typescript
import { defaultDeploymentRegistry, DeploymentAdapter, DeploymentInput, DeploymentResult } from '@sitespec/deployment-adapter';

export class MyCustomAdapter implements DeploymentAdapter {
  readonly providerId = 'my-provider';
  readonly providerName = 'My Hosting Provider';

  async validateConfig(config) {
    return { valid: true, errors: [] };
  }

  async deploy(input: DeploymentInput): Promise<DeploymentResult> {
    // perform deployment
    return {
      deploymentId: 'dep-1',
      provider: this.providerId,
      url: 'https://mysite.com',
      status: 'deployed',
      deployedAt: new Date().toISOString()
    };
  }
}

defaultDeploymentRegistry.register(new MyCustomAdapter());
```

