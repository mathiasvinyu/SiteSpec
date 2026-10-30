# Deployment Adapter Contract Specification

Package: `@sitespec/deployment-adapter`

## 1. Interface Definition

```typescript
import { BuildPackageManifest, EnvironmentConfig, DeploymentResult } from './types';

export interface DeploymentInput {
  packagePath: string;
  manifest: BuildPackageManifest;
  environment: EnvironmentConfig;
  dryRun?: boolean;
}

export interface DeploymentAdapter {
  readonly providerId: string;
  readonly providerName: string;

  /**
   * Validate that all required credentials, configuration parameters,
   * and environment variables are present and correctly formatted.
   */
  validateConfig(config: EnvironmentConfig): Promise<{ valid: boolean; errors: string[] }>;

  /**
   * Execute deployment of a verified build package to the hosting provider.
   */
  deploy(input: DeploymentInput): Promise<DeploymentResult>;
}

export interface DeploymentAdapterRegistry {
  register(adapter: DeploymentAdapter): void;
  get(providerId: string): DeploymentAdapter | undefined;
  list(): string[];
}
```

## 2. Cloudflare Pages Adapter Implementation Contract

Package: `@sitespec/cloudflare-adapter`
Implements: `DeploymentAdapter`

- **Provider ID**: `cloudflare-pages`
- **Required Environment Configuration**:
  - `CLOUDFLARE_API_TOKEN`: Cloudflare Pages Direct Upload API token
  - `CLOUDFLARE_ACCOUNT_ID`: Cloudflare target account ID
  - `CLOUDFLARE_PROJECT_NAME`: Pages project name
  - Optional `CLOUDFLARE_BRANCH`: Target branch for preview vs production deployments (default: derived from environment)
- **Deployment Behavior**:
  - Validates `dist/` directory exists inside `packagePath/frontend`.
  - In `dryRun` mode: Inspects files, verifies token authentication with Cloudflare API, computes asset manifest without mutating production state.
  - In live mode: Uploads assets to Cloudflare Pages deployment endpoint, polls until status is active/ready, and returns live URL and deployment ID.

