import type { SiteSpecV1 } from '@sitespec/core';

export type AdapterCategory = 'frontend' | 'cms' | 'deployment';

export interface DiagnosticItem {
  severity: 'info' | 'warning' | 'error';
  code: string;
  message: string;
  target?: string;
  remediation?: string;
}

export interface AdapterValidationResult {
  valid: boolean;
  diagnostics: DiagnosticItem[];
}

export interface BaseAdapter<TCapabilities extends object = object> {
  readonly id: string;
  readonly name: string;
  readonly version: string;
  readonly category: AdapterCategory;
  readonly capabilities: TCapabilities;
  validate(context: unknown): Promise<AdapterValidationResult>;
}

// -------------------------------------------------------------
// Frontend Adapter Contracts
// -------------------------------------------------------------
export interface FrontendCapabilities {
  staticGeneration: boolean;
  ssr: boolean;
  isr: boolean;
  apiRoutes: boolean;
  imageOptimization: boolean;
  clientHydration: boolean;
  customRouting: boolean;
  designTokenMapping: boolean;
}

export interface FrontendGenerateOptions {
  outDir: string;
  projectName?: string;
  mode?: 'sync' | 'clean';
  debug?: boolean;
  cmsEndpoint?: string;
}

export interface FrontendGenerateResult {
  adapterId: string;
  outDir: string;
  filesEmitted: string[];
  routesGenerated: string[];
  designTokensEmitted: boolean;
  diagnostics: DiagnosticItem[];
  buildReady: boolean;
}

export interface FrontendAdapter extends BaseAdapter<FrontendCapabilities> {
  readonly category: 'frontend';
  validate(spec: SiteSpecV1, options?: FrontendGenerateOptions): Promise<AdapterValidationResult>;
  generate(spec: SiteSpecV1, options: FrontendGenerateOptions): Promise<FrontendGenerateResult>;
  build?(projectPath: string): Promise<{ success: boolean; log: string; diagnostics: DiagnosticItem[] }>;
}

// -------------------------------------------------------------
// CMS Adapter Contracts
// -------------------------------------------------------------
export interface CMSCapabilities {
  contentModeling: boolean;
  taxonomies: boolean;
  relationships: boolean;
  globals: boolean;
  mediaHandling: boolean;
  draftContent: boolean;
  webhooks: boolean;
  graphql: boolean;
  restApi: boolean;
}

export interface CMSGenerateOptions {
  outDir: string;
  prefix?: string;
  mode?: 'sync' | 'clean';
}

export interface CMSGenerateResult {
  adapterId: string;
  outDir: string;
  filesEmitted: string[];
  schemasEmitted: string[];
  collectionsEmitted: string[];
  diagnostics: DiagnosticItem[];
}

export interface CMSAdapter extends BaseAdapter<CMSCapabilities> {
  readonly category: 'cms';
  validate(spec: SiteSpecV1, options?: CMSGenerateOptions): Promise<AdapterValidationResult>;
  generate(spec: SiteSpecV1, options: CMSGenerateOptions): Promise<CMSGenerateResult>;
  exportSchema?(spec: SiteSpecV1): Promise<{ format: string; schema: unknown }>;
}

// -------------------------------------------------------------
// Deployment Adapter Contracts
// -------------------------------------------------------------
export interface DeploymentCapabilities {
  staticHosting: boolean;
  serverlessFunctions: boolean;
  edgeFunctions: boolean;
  previewDeployments: boolean;
  envVarManagement: boolean;
  customDomains: boolean;
  zeroConfigFrameworks: string[];
}

export interface DeploymentInput {
  packagePath: string;
  environment: {
    name: 'development' | 'staging' | 'production';
    publicUrl?: string;
    secrets?: Record<string, string>;
  };
  dryRun?: boolean;
}

export interface DeploymentResult {
  deploymentId: string;
  provider: string;
  status: 'success' | 'failed';
  url?: string;
  previewUrl?: string;
  deployedAt: string;
  diagnostics: DiagnosticItem[];
  metadata?: Record<string, unknown>;
}

export interface DeploymentAdapter extends BaseAdapter<DeploymentCapabilities> {
  readonly category: 'deployment';
  validate(context: DeploymentInput): Promise<AdapterValidationResult>;
  package(input: { projectPath: string; outDir: string }): Promise<{ packagePath: string; manifest: unknown }>;
  deploy(input: DeploymentInput): Promise<DeploymentResult>;
}



// -------------------------------------------------------------
// Content Hydration Contracts & Types
// -------------------------------------------------------------
export type ContentFieldType =
  | 'string'
  | 'text'
  | 'markdown'
  | 'richText'
  | 'number'
  | 'boolean'
  | 'date'
  | 'dateTime'
  | 'image'
  | 'media'
  | 'reference'
  | 'repeater'
  | 'select'
  | 'enum';

export interface HydratedRecord {
  id: string;
  entityId: string;
  slug: string;
  title: string;
  data: Record<string, unknown>;
  metadata: {
    createdAt: string;
    updatedAt: string;
    author?: string;
    status: 'published' | 'draft';
  };
}

export interface HydratedDataset {
  archetype: string;
  generatedAt: string;
  collections: Record<string, HydratedRecord[]>;
}

export interface CMSExportOptions {
  outDir: string;
  prefix?: string;
  enableGraphQL?: boolean;
  target?: 'wordpress' | 'payload' | 'sanity';
}

export interface CMSExportResult {
  adapterId: string;
  outDir: string;
  filesEmitted: string[];
  schemasEmitted: string[];
  collectionsEmitted: string[];
  queriesEmitted?: string[];
  diagnostics: DiagnosticItem[];
}
