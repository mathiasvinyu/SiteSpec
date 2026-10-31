/**
 * SiteSpec Generator v1 API Contract
 * 
 * Defines the public interfaces for packages/sitespec-assembly
 * and packages/sitespec-generator.
 */

import { BusinessProfile } from '@sitespec/business-discovery';
import { ArchitectureBlueprint } from '@sitespec/architecture-blueprint';
import { ContentModelBlueprint } from '@sitespec/content-blueprint';
import { DesignSystemBlueprint } from '@sitespec/design-blueprint';
import { SiteSpec } from '@sitespec/core';

export type SpecificationStatus = 'draft' | 'candidate' | 'approved' | 'archived';

export interface BundleMetadata {
  bundleId: string;
  createdAt: string;
  sourceLocations: {
    businessProfile?: string;
    architectureBlueprint?: string;
    contentModelBlueprint?: string;
    designSystemBlueprint?: string;
  };
  versions: {
    businessProfile?: string;
    architectureBlueprint?: string;
    contentModelBlueprint?: string;
    designSystemBlueprint?: string;
  };
}

export interface BlueprintBundle {
  businessProfile: BusinessProfile;
  architectureBlueprint: ArchitectureBlueprint;
  contentModelBlueprint: ContentModelBlueprint;
  designSystemBlueprint: DesignSystemBlueprint;
  metadata?: BundleMetadata;
}

export interface ValidationDiagnostic {
  code: string;
  severity: 'error' | 'warning';
  message: string;
  sourceBlueprint: 'business' | 'architecture' | 'content' | 'design';
  path: string;
  remediation?: string;
}

export interface CrossValidationResult {
  valid: boolean;
  diagnostics: ValidationDiagnostic[];
  stats: {
    pagesChecked: number;
    entitiesChecked: number;
    tokensChecked: number;
    routesChecked: number;
  };
}

export interface SynthesisReport {
  generatedAt: string;
  siteName: string;
  status: SpecificationStatus;
  pageCount: number;
  entityCount: number;
  tokenCount: number;
  navigationMenuCount: number;
  journeyCount: number;
  validationSummary: {
    errors: number;
    warnings: number;
  };
  provenanceSummary: Record<string, { source: string; count: number }>;
}

export interface SynthesisOptions {
  strict?: boolean;
  allowDraftInputs?: boolean;
  targetStatus?: 'draft' | 'candidate';
  overrideDefaults?: Record<string, unknown>;
}

export interface SynthesisResult {
  success: boolean;
  siteSpec: SiteSpec | null;
  report: SynthesisReport;
  diagnostics: ValidationDiagnostic[];
  contentHash: string | null;
}

/**
 * Pure Functional Assembly Engine Interface (packages/sitespec-assembly)
 */
export interface ISiteSpecAssembler {
  validateBundle(bundle: BlueprintBundle): CrossValidationResult;
  assemble(bundle: BlueprintBundle, options?: SynthesisOptions): SynthesisResult;
  computeCanonicalHash(siteSpec: SiteSpec): string;
}

/**
 * Orchestration & Service Interface (packages/sitespec-generator)
 */
export interface ISiteSpecGeneratorService {
  loadBundleFromDirectory(dirPath: string): Promise<BlueprintBundle>;
  generateCandidate(bundlePathOrBundle: string | BlueprintBundle, options?: SynthesisOptions): Promise<SynthesisResult>;
  approveSpecification(specPath: string, approverName: string): Promise<{ success: boolean; siteSpec: SiteSpec; contentHash: string }>;
  writeSynthesisArtifacts(outputDir: string, result: SynthesisResult): Promise<void>;
}
