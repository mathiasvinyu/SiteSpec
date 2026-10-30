import * as fs from 'node:fs';
import * as path from 'node:path';
import { EnvironmentConfig, EnvironmentConfigSchema, EnvironmentTier } from '@sitespec/deployment-adapter';

export interface LoadEnvironmentOptions {
  environment: EnvironmentTier;
  configPath?: string;
  cwd?: string;
}

export function loadEnvironmentConfig(options: LoadEnvironmentOptions): EnvironmentConfig {
  const cwd = options.cwd || process.cwd();
  let fileConfig: Record<string, unknown> = {};

  const candidates = options.configPath
    ? [path.resolve(cwd, options.configPath)]
    : [
        path.resolve(cwd, `sitespec.env.${options.environment}.json`),
        path.resolve(cwd, `sitespec.env.json`),
      ];

  for (const candidate of candidates) {
    if (fs.existsSync(candidate)) {
      try {
        const raw = fs.readFileSync(candidate, 'utf-8');
        fileConfig = JSON.parse(raw);
        break;
      } catch (err: any) {
        throw new Error(`Failed to parse environment config file at ${candidate}: ${err.message}`);
      }
    }
  }

  // Overlay environment variables
  const envConfig: Record<string, unknown> = {
    name: options.environment,
    publicUrl: process.env.SITESPEC_PUBLIC_URL || fileConfig.publicUrl,
    cmsApiUrl: process.env.SITESPEC_CMS_API_URL || fileConfig.cmsApiUrl,
    graphqlEndpoint: process.env.SITESPEC_GRAPHQL_ENDPOINT || fileConfig.graphqlEndpoint,
    deploymentTarget: {
      provider:
        process.env.SITESPEC_DEPLOY_PROVIDER ||
        (fileConfig.deploymentTarget as any)?.provider ||
        'cloudflare-pages',
      projectId:
        process.env.SITESPEC_DEPLOY_PROJECT_ID ||
        process.env.CLOUDFLARE_PROJECT_NAME ||
        (fileConfig.deploymentTarget as any)?.projectId ||
        'sitespec-site',
      accountId:
        process.env.SITESPEC_DEPLOY_ACCOUNT_ID ||
        process.env.CLOUDFLARE_ACCOUNT_ID ||
        (fileConfig.deploymentTarget as any)?.accountId,
      branch:
        process.env.SITESPEC_DEPLOY_BRANCH ||
        process.env.CLOUDFLARE_BRANCH ||
        (fileConfig.deploymentTarget as any)?.branch,
    },
    secrets: {
      CLOUDFLARE_API_TOKEN:
        process.env.CLOUDFLARE_API_TOKEN ||
        ((fileConfig.secrets as any)?.CLOUDFLARE_API_TOKEN ?? ''),
      ...((fileConfig.secrets as Record<string, string>) || {}),
    },
  };

  const parsed = EnvironmentConfigSchema.safeParse(envConfig);
  if (!parsed.success) {
    const issues = parsed.error.issues.map((i) => `${i.path.join('.')}: ${i.message}`).join(', ');
    throw new Error(`Invalid environment configuration: ${issues}`);
  }

  return parsed.data;
}

