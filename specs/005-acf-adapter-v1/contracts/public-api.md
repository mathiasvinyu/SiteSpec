# Public Contracts: ACF Adapter v1

## 1. Core API (`@sitespec/acf-adapter`)

```typescript
import type { SiteSpec } from '@sitespec/core';
import type { CanonicalContentModel } from './types/canonical.js';
import type { AcfJsonFieldGroup } from './types/acf.js';

export interface ACFAdapterOptions {
  /**
   * Target format for the generated ACF artifacts.
   * Default: 'json'
   */
  format?: 'json' | 'php' | 'both';

  /**
   * Custom field key prefix.
   * Default: 'field_'
   */
  fieldPrefix?: string;

  /**
   * Custom group key prefix.
   * Default: 'group_sitespec_'
   */
  groupPrefix?: string;

  /**
   * Whether to include anti-tampering provenance headers in output.
   * Default: true
   */
  provenanceHeaders?: boolean;
}

export interface ACFGenerationResult {
  success: boolean;
  model: CanonicalContentModel;
  fieldGroups: AcfJsonFieldGroup[];
  files: Array<{
    path: string;       // e.g. "acf-json/group_sitespec_service.json" or "includes/acf-fields.php"
    content: string;
    format: 'json' | 'php';
  }>;
  warnings: string[];
}

/**
 * Normalizes a validated SiteSpec into an intermediate CanonicalContentModel.
 */
export function normalizeToContentModel(spec: SiteSpec): CanonicalContentModel;

/**
 * Compiles a CanonicalContentModel into ACF Field Group JSON structures.
 */
export function compileContentModelToACF(
  model: CanonicalContentModel,
  options?: ACFAdapterOptions
): AcfJsonFieldGroup[];

/**
 * Renders ACF Field Group definitions into filesystem-ready output files.
 */
export function renderACFOutput(
  fieldGroups: AcfJsonFieldGroup[],
  options?: ACFAdapterOptions
): ACFGenerationResult['files'];

/**
 * Main end-to-end pipeline entrypoint: Transforms SiteSpec directly into ACF artifacts.
 */
export async function generateACF(
  spec: SiteSpec,
  options?: ACFAdapterOptions
): Promise<ACFGenerationResult>;
```

---

## 2. CLI Interface

The ACF adapter can be invoked programmatically or via CLI:

```bash
# Generate ACF JSON directly from a SiteSpec YAML or JSON file
sitespec acf generate --spec ./sitespec.yaml --out ./dist/acf

# Options
# --format <json|php|both>   Output format (default: json)
# --dry-run                  Compile and validate without writing files to disk
```

