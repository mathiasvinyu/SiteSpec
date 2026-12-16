import type { SiteSpecV1 } from '@sitespec/core';

export type SiteSpec = SiteSpecV1;

export interface GenerateOptions {
  /** Target filesystem directory where the Astro project will be emitted */
  outDir: string;

  /** Project name for generated package.json (defaults to spec.site.slug or 'sitespec-astro-site') */
  projectName?: string;

  /** Overwrite policy: 'clean' wipes outDir before emission; 'sync' overwrites generated files and removes orphaned files (default: 'sync') */
  mode?: 'sync' | 'clean';

  /** Include debug comments and unminified formatting */
  debug?: boolean;

  /** Headless CMS client integration to emit ('payload' | 'none', default: 'payload' when collections exist) */
  cms?: 'payload' | 'none';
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

export interface ResolvedRoute {
  pageId: string;
  slug: string;
  canonicalPath: string;
  filePath: string;
  templateId: string;
  layoutFile: string;
  seo: ResolvedPageSEO;
  sections: ResolvedSection[];
  collectionSlug?: string;
  mockRecords?: Array<{ params: Record<string, string>; props?: Record<string, any> }>;
}

export interface ResolvedPageSEO {
  title: string;
  description: string;
  canonicalUrl?: string;
  robots?: string;
  twitterCard?: string;
  jsonLd?: string;
  openGraph?: {
    title: string;
    description: string;
    type?: string;
    image?: string;
  };
}

export interface ResolvedSection {
  id: string;
  componentType: string;
  componentName: string;
  importPath: string;
  props: Record<string, any>;
}

export interface ResolvedNavigation {
  brandName?: string;
  tagline?: string;
  primaryHeader: ResolvedNavItem[];
  footer: {
    columns: ResolvedNavColumn[];
    legalLinks: ResolvedNavItem[];
    copyrightNotice?: string;
  };
}

export interface ResolvedNavItem {
  id: string;
  label: string;
  url: string;
  isExternal: boolean;
  isPrimaryButton?: boolean;
  children?: ResolvedNavItem[];
}

export interface ResolvedNavColumn {
  id: string;
  title: string;
  items: ResolvedNavItem[];
}

export interface SiteSpecManifest {
  generator: string;
  generatorVersion: string;
  specId: string;
  specRevision?: string;
  generatedAt: string;
  files: Record<string, {
    hash: string;
    byteSize: number;
  }>;
}
