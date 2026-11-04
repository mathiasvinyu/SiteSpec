# Authoring Third-Party SiteSpec Adapters

The SiteSpec platform follows an architectural doctrine:
**The Specification Is The Product; Everything Else Is An Adapter.**

This guide outlines how to build and register new implementation adapters (Frontend, CMS, or Deployment) for SiteSpec.

---

## 1. Adapter Categories and Interfaces

All adapters extend `BaseAdapter` from `@sitespec/adapter-framework` and belong to one of three categories:

### A. Frontend Adapters (`category: 'frontend'`)
Frontend adapters compile canonical SiteSpec pages, layouts, and design tokens into framework-specific projects (e.g., Next.js, Remix, SvelteKit).
```typescript
import type { FrontendAdapter, FrontendCapabilities, FrontendGenerateOptions, FrontendGenerateResult } from '@sitespec/adapter-framework';

export class CustomFrontendAdapter implements FrontendAdapter {
  public readonly id = 'custom-frontend';
  public readonly name = 'Custom Frontend Adapter';
  public readonly version = '1.0.0';
  public readonly category = 'frontend' as const;

  public readonly capabilities: FrontendCapabilities = {
    staticGeneration: true,
    ssr: false,
    isr: false,
    apiRoutes: false,
    imageOptimization: true,
    clientHydration: true,
    customRouting: true,
    designTokenMapping: true
  };

  async validate(spec, options) { ... }
  async generate(spec, options) { ... }
}
```

### B. CMS Adapters (`category: 'cms'`)
CMS adapters compile SiteSpec content models, field definitions, and taxonomies into schemas or config files for content platforms (e.g. Sanity, Strapi, Contentful).
```typescript
import type { CMSAdapter, CMSCapabilities, CMSGenerateOptions, CMSGenerateResult } from '@sitespec/adapter-framework';

export class CustomCMSAdapter implements CMSAdapter {
  public readonly id = 'custom-cms';
  public readonly name = 'Custom CMS Adapter';
  public readonly version = '1.0.0';
  public readonly category = 'cms' as const;

  public readonly capabilities: CMSCapabilities = {
    contentModeling: true,
    taxonomies: true,
    relationships: true,
    globals: true,
    mediaHandling: true,
    draftContent: true,
    webhooks: true,
    graphql: true,
    restApi: true
  };

  async validate(spec, options) { ... }
  async generate(spec, options) { ... }
  async exportSchema(spec) { ... }
}
```

### C. Deployment Adapters (`category: 'deployment'`)
Deployment adapters package generated outputs and deploy them to cloud providers (e.g. AWS Amplify, Render, Cloudflare).
```typescript
import type { DeploymentAdapter, DeploymentCapabilities, DeploymentInput, DeploymentResult } from '@sitespec/adapter-framework';

export class CustomDeploymentAdapter implements DeploymentAdapter {
  public readonly id = 'custom-cloud';
  public readonly name = 'Custom Cloud Deployment';
  public readonly version = '1.0.0';
  public readonly category = 'deployment' as const;

  public readonly capabilities: DeploymentCapabilities = {
    staticHosting: true,
    serverlessFunctions: true,
    edgeFunctions: false,
    previewDeployments: true,
    envVarManagement: true,
    customDomains: true,
    zeroConfigFrameworks: ['astro', 'nextjs']
  };

  async validate(context) { ... }
  async package(input) { ... }
  async deploy(input) { ... }
}
```

---

## 2. Registering Adapters

Register your adapter with the `AdapterRegistry`:
```typescript
import { AdapterRegistry } from '@sitespec/adapter-registry';
import { CustomFrontendAdapter } from './custom-frontend.js';

const registry = new AdapterRegistry();
registry.register(new CustomFrontendAdapter());
```

---

## 3. Testing Compliance

Always validate your adapter using `ContractValidator` from `@sitespec/adapter-validation`:
```typescript
import { ContractValidator } from '@sitespec/adapter-validation';

const result = ContractValidator.validate(new CustomFrontendAdapter());
expect(result.valid).toBe(true);
```

