import type { SiteSpec } from './types.js';
import type { GenerateOptions, GenerationResult } from './types.js';
import { generateAstroSite } from './generator.js';

export { generateAstroSite };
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
