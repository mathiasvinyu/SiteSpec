# Contract: Headless CMS Adapter

**Interface**: `packages/adapter-framework` / `packages/wordpress-adapter`  
**Purpose**: Compiles canonical SiteSpec content models into CMS-native schema exports, field groups, and GraphQL queries.

```typescript
import type { SiteSpecV1 } from '@sitespec/core';
import type { CMSCapabilities, AdapterValidationResult } from '@sitespec/adapter-framework';

export interface CMSExportOptions {
  outDir: string;
  prefix?: string;                 // Prefix for CPTs and ACF fields (e.g. "sitespec_")
  enableGraphQL?: boolean;         // Emit WPGraphQL configurations (default: true)
  target?: 'wordpress' | 'payload' | 'sanity';
}

export interface CMSExportResult {
  adapterId: string;
  outDir: string;
  filesEmitted: string[];          // Paths to generated files
  schemasEmitted: string[];        // Specific schema / JSON definitions
  collectionsEmitted: string[];    // Names of entities mapped
  queriesEmitted?: string[];       // Paths to GraphQL query files
  diagnostics: Array<{
    severity: 'error' | 'warning' | 'info';
    message: string;
    entityId?: string;
  }>;
}

export interface HeadlessCMSAdapter {
  readonly id: string;
  readonly name: string;
  readonly capabilities: CMSCapabilities;

  validate(spec: SiteSpecV1, options?: CMSExportOptions): Promise<AdapterValidationResult>;
  exportCMSBundle(spec: SiteSpecV1, options: CMSExportOptions): Promise<CMSExportResult>;
}
```

