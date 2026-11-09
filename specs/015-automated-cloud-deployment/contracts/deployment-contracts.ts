/**
 * Phase 7 Cloud Deployment & Infrastructure Contracts
 */

export type CloudProvider = 'cloudflare-pages' | 'vercel' | 'netlify';
export type DeployEnvironment = 'development' | 'preview' | 'production';

export interface HeaderRule {
  path: string;
  headers: Record<string, string>;
}

export interface RedirectRule {
  from: string;
  to: string;
  status?: number;
}

export interface SecretBinding {
  key: string;
  source: 'env' | 'secret-store';
  required: boolean;
}

export interface QualityBudgetSpec {
  performance: number; // e.g. 95
  accessibility: number; // e.g. 100
  bestPractices: number; // e.g. 95
  seo: number; // e.g. 100
  maxBundleSizeKb?: number;
}

export interface DeploymentProfileSpec {
  id: string;
  provider: CloudProvider;
  environment: DeployEnvironment;
  outputDir: string;
  customDomains?: string[];
  headers?: HeaderRule[];
  redirects?: RedirectRule[];
  secretBindings?: SecretBinding[];
  qualityBudget?: QualityBudgetSpec;
}

export interface AuditViolation {
  category: 'performance' | 'accessibility' | 'bestPractices' | 'seo';
  metric: string;
  actual: number;
  expected: number;
  message: string;
}

export interface QualityAuditReport {
  timestamp: string;
  passed: boolean;
  scores: {
    performance: number;
    accessibility: number;
    bestPractices: number;
    seo: number;
  };
  budget: QualityBudgetSpec;
  violations: AuditViolation[];
  summary: string;
}

export interface GeneratedDeploymentPackage {
  provider: CloudProvider;
  configFiles: { path: string; content: string }[];
  preflightChecks: { name: string; passed: boolean; message?: string }[];
}

export interface DeploymentAdapter {
  provider: CloudProvider;
  generateConfig(profile: DeploymentProfileSpec): { path: string; content: string }[];
  validatePreflight(profile: DeploymentProfileSpec, buildDir: string): { name: string; passed: boolean; message?: string }[];
}

