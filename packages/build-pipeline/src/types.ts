import { z } from 'zod';
import {
  EnvironmentConfig,
  EnvironmentTier,
  DeploymentResult,
  BuildPackageManifest,
} from '@sitespec/deployment-adapter';

export type { EnvironmentConfig, EnvironmentTier, DeploymentResult, BuildPackageManifest };

export const PipelineConfigSchema = z.object({
  specPath: z.string().min(1),
  outputDir: z.string().min(1).default('.sitespec-pkg'),
  environment: z.enum(['development', 'staging', 'production']).default('staging'),
  clean: z.boolean().default(false),
  skipDeploy: z.boolean().default(false),
  dryRun: z.boolean().default(false),
  deploymentProvider: z.string().optional(),
  providerConfig: z.record(z.unknown()).optional(),
});

export type PipelineConfig = z.infer<typeof PipelineConfigSchema>;

export type StageStatus = 'pending' | 'running' | 'succeeded' | 'failed' | 'skipped';

export interface StageDiagnostic {
  level: 'info' | 'warn' | 'error';
  code: string;
  message: string;
  path?: string;
}

export interface StageResult<T = unknown> {
  stage: string;
  status: StageStatus;
  startedAt: string;
  completedAt: string;
  durationMs: number;
  output?: T;
  diagnostics: StageDiagnostic[];
}

export interface VerificationCheck {
  id: string;
  name: string;
  passed: boolean;
  durationMs: number;
  details?: string;
  error?: string;
}

export interface VerificationReport {
  timestamp: string;
  passed: boolean;
  totalChecks: number;
  passedChecks: number;
  failedChecks: number;
  checks: VerificationCheck[];
}

export interface PipelineExecutionResult {
  runId: string;
  specId: string;
  specHash: string;
  environment: EnvironmentTier;
  status: 'succeeded' | 'failed';
  startedAt: string;
  completedAt: string;
  totalDurationMs: number;
  stages: StageResult[];
  packagePath?: string;
  verificationReport?: VerificationReport;
  deploymentResult?: DeploymentResult;
}

