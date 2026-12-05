import { CompatibilityConstraint } from "./types.js";

export interface AssetPayload {
  manifest: Record<string, unknown>;
  blueprints?: Record<string, unknown>;
  contentModels?: Record<string, unknown>;
  designTokens?: Record<string, unknown>;
  templates?: Record<string, unknown>;
}

export interface ValidationIssue {
  severity: "error" | "warning" | "info";
  rule: string;
  message: string;
  path?: string;
}

export interface ValidationReport {
  passed: boolean;
  score: number;
  schemaValid: boolean;
  governanceValid: boolean;
  compatibilityValid: boolean;
  issues: ValidationIssue[];
}

export interface AssetVersion {
  versionId: string;
  assetId: string;
  versionNumber: string;
  changelog: string;
  specPayload: AssetPayload;
  compatibility: CompatibilityConstraint;
  validation: ValidationReport;
  checksum: string;
  publishedAt: string;
}

