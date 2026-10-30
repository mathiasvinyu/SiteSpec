# Public API Contract: WPGraphQL Adapter v1

`packages/wpgraphql-adapter` is a TypeScript compiler module that consumes a validated SiteSpec (and optional companion manifests) and deterministically produces WPGraphQL schema exposure code and metadata.

## 1. Primary Entry Point API

```typescript
import type { SiteSpecV1 as SiteSpec } from '@sitespec/core';

export interface WPGraphQLAdapterOptions {
  /** Optional namespace/prefix for custom GraphQL types to avoid collisions (default: '') */
  typePrefix?: string;

  /** Namespace/field name under which ACF fields are grouped on posts (default: 'details' or direct) */
  acfFieldNamespace?: string;

  /** Optional WordPress Adapter manifest for verifying registered post types/taxonomies */
  wpManifest?: {
    cpts?: Array<{ slug: string; name: string }>;
    taxonomies?: Array<{ slug: string; name: string }>;
  };

  /** Optional ACF Adapter field groups / manifest */
  acfManifest?: {
    fieldGroups?: any[];
  };

  /** Output format (default: 'both') */
  format?: 'php' | 'json' | 'both';

  /** Include provenance headers (default: true) */
  provenanceHeaders?: boolean;
}

export interface RenderedFile {
  path: string;
  content: string;
}

export interface WPGraphQLArtifactBundle {
  /** High-level success flag */
  success: boolean;

  /** Normalized GraphQL-IR representation */
  model: GraphQLSchemaModel;

  /** Emitted files (e.g., inc/wpgraphql-schema.php, manifest.json) */
  files: RenderedFile[];

  /** Any non-fatal diagnostics or warnings emitted during compilation */
  warnings: string[];
}
```

### Main Function Signatures

```typescript
/**
 * Validates a SiteSpec against WPGraphQL schema exposure constraints (reserved words, collisions).
 */
export function validateWPGraphQLMapping(
  spec: SiteSpec,
  options?: WPGraphQLAdapterOptions
): ValidationResult;

/**
 * Normalizes SiteSpec into an abstract GraphQL Exposure Intermediate Representation (GraphQL-IR).
 */
export function compileGraphQLModel(
  spec: SiteSpec,
  options?: WPGraphQLAdapterOptions
): GraphQLSchemaModel;

/**
 * Renders a GraphQLSchemaModel into a WordPress drop-in file bundle (PHP hooks and manifest.json).
 */
export function renderWPGraphQLBundle(
  model: GraphQLSchemaModel,
  options?: WPGraphQLAdapterOptions
): WPGraphQLArtifactBundle;

/**
 * Full pipeline orchestrator: validates, compiles, and renders the WPGraphQL adapter output.
 */
export function compileWPGraphQLAdapter(
  spec: SiteSpec,
  options?: WPGraphQLAdapterOptions
): WPGraphQLArtifactBundle;
```

---

## 2. Emitted File Artifacts

When `compileWPGraphQLAdapter(spec)` runs, it produces:

1. `inc/wpgraphql-schema.php`:
   - Self-contained PHP drop-in that hooks into WordPress action `graphql_register_types`.
   - Exposes types, fields, relationships, and global settings cleanly.
   - Attaches `show_in_graphql => true` args to post types and taxonomies.

2. `manifest.json`:
   - Machine-readable JSON dictionary of all exposed GraphQL types, queries, fields, and connections.
   - Allows downstream frontend consumers (such as Astro or static generators) to inspect the complete schema contract offline.

