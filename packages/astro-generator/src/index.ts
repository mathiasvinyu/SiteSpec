import type { SiteSpec } from './types.js';
import type { GenerateOptions, GenerationResult } from './types.js';
import { generateAstroSite } from './generator.js';
import { AstroFrontendAdapter } from './adapter.js';

export * from './interactive/interactive-form-generator.js';
export * from './interactive/search-filter-generator.js';
export * from './interactive/search-index-builder.js';
export * from './interactive/portal-generator.js';
export * from './generators/cms-client.js';
export * from './generators/preview-api.js';
export * from './serializers/lexical-serializer.js';
export * from './pipeline/02-resolve-tokens.js';

export { generateAstroSite, AstroFrontendAdapter };

export type {
  GenerateOptions,
  GenerationResult,
  GenerationDiagnostic,
  ResolvedRoute,
  ResolvedSection,
  ResolvedNavigation,
  ResolvedNavItem,
  ResolvedNavColumn,
  SiteSpecManifest
} from './types.js';
