import { z } from 'zod';

export type EnvironmentTier = 'development' | 'staging' | 'production';

export const EnvironmentConfigSchema = z.object({
  name: z.enum(['development', 'staging', 'production']),
  publicUrl: z.string().url().optional(),
  cmsApiUrl: z.string().url().optional(),
  graphqlEndpoint: z.string().url().optional(),
  deploymentTarget: z.object({
    provider: z.string().min(1),
    projectId: z.string().min(1),
    accountId: z.string().optional(),
    branch: z.string().optional(),
  }),
  secrets: z.record(z.string()).optional(),
});

export type EnvironmentConfig = z.infer<typeof EnvironmentConfigSchema>;

export interface BuildPackageManifest {
  manifestVersion: '1.0.0';
  specProvenance: {
    siteId: string;
    siteTitle: string;
    specVersion: string;
    specHash: string;
    timestamp: string;
  };
  generatorVersions: {
    buildPipeline: string;
    validationEngine: string;
    wordpressAdapter: string;
    acfAdapter: string;
    wpgraphqlAdapter: string;
    astroGenerator: string;
  };
  environment: EnvironmentTier;
  buildOutputs: {
    frontendDir: string;
    cmsDir: string;
    verificationReportFile: string;
  };
  checksums: Record<string, string>;
}

export interface DeploymentInput {
  packagePath: string;
  manifest: BuildPackageManifest;
  environment: EnvironmentConfig;
  dryRun?: boolean;
}

export interface DeploymentResult {
  deploymentId: string;
  provider: string;
  url: string;
  aliasUrl?: string;
  status: 'deployed' | 'failed';
  deployedAt: string;
  providerMetadata?: Record<string, unknown>;
  errorMessage?: string;
}

export interface DeploymentAdapter {
  readonly providerId: string;
  readonly providerName: string;

  validateConfig(config: EnvironmentConfig): Promise<{ valid: boolean; errors: string[] }>;
  deploy(input: DeploymentInput): Promise<DeploymentResult>;
}

