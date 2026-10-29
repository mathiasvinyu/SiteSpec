# Contract: Astro Generator Public TypeScript API

This contract defines the public programmatic interface for `packages/astro-generator`.

```typescript
import type { SiteSpec } from '@sitespec/core';

export interface GenerateOptions {
  /** Target filesystem directory where the Astro project will be emitted */
  outDir: string;

  /** Project name for generated package.json (defaults to spec.site.slug or 'sitespec-astro-site') */
  projectName?: string;

  /** Overwrite policy: 'clean' wipes outDir before emission; 'sync' overwrites generated files and removes orphaned files (default: 'sync') */
  mode?: 'sync' | 'clean';

  /** Include debug comments and unminified formatting */
  debug?: boolean;
}

export interface GenerationDiagnostic {
  level: 'info' | 'warning' | 'error';
  code: string;
  message: string;
  path?: string;
}

export interface GenerationResult {
  success: boolean;
  outDir: string;
  filesWritten: string[];
  filesRemoved: string[];
  routesGenerated: string[];
  diagnostics: GenerationDiagnostic[];
  durationMs: number;
}

/**
 * Deterministically generates a complete, build-ready Astro project from a validated SiteSpec document.
 *
 * @param spec - Validated SiteSpec v1 document
 * @param options - Generation options (target output directory, mode, etc.)
 * @returns GenerationResult containing emitted files, routes, and diagnostics
 * @throws Error if pre-flight validation fails or unrecoverable error occurs
 */
export declare function generateAstroSite(
  spec: SiteSpec,
  options: GenerateOptions
): Promise<GenerationResult>;
```

