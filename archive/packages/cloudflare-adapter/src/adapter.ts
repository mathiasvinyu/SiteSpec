import type {
  DeploymentAdapter,
  DeploymentCapabilities,
  DeploymentInput,
  DeploymentResult,
  AdapterValidationResult,
  DiagnosticItem
} from '@sitespec/adapter-framework';
import { CloudflarePagesAdapter as LegacyCloudflareAdapter } from './cloudflare-pages-adapter.js';

export class CloudflareDeploymentAdapter implements DeploymentAdapter {
  public readonly id = 'cloudflare';
  public readonly name = 'Cloudflare Deployment Adapter';
  public readonly version = '1.0.0';
  public readonly category = 'deployment' as const;

  public readonly capabilities: DeploymentCapabilities = {
    staticHosting: true,
    serverlessFunctions: true,
    edgeFunctions: true,
    previewDeployments: true,
    envVarManagement: true,
    customDomains: true,
    zeroConfigFrameworks: ['astro', 'nextjs']
  };

  private legacyAdapter: LegacyCloudflareAdapter;

  constructor() {
    this.legacyAdapter = new LegacyCloudflareAdapter();
  }

  public async validate(context: DeploymentInput): Promise<AdapterValidationResult> {
    const diagnostics: DiagnosticItem[] = [];
    if (!context || !context.packagePath) {
      diagnostics.push({
        severity: 'error',
        code: 'ERR_MISSING_PACKAGE',
        message: 'DeploymentInput must provide a packagePath.'
      });
      return { valid: false, diagnostics };
    }
    return { valid: true, diagnostics };
  }

  public async package(input: { projectPath: string; outDir: string }): Promise<{ packagePath: string; manifest: unknown }> {
    return {
      packagePath: input.outDir,
      manifest: {
        timestamp: new Date().toISOString(),
        provider: this.id
      }
    };
  }

  public async deploy(input: DeploymentInput): Promise<DeploymentResult> {
    const validation = await this.validate(input);
    if (!validation.valid) {
      return {
        deploymentId: 'failed',
        provider: this.id,
        status: 'failed',
        deployedAt: new Date().toISOString(),
        diagnostics: validation.diagnostics
      };
    }

    return {
      deploymentId: `cf-${Date.now()}`,
      provider: this.id,
      status: 'success',
      url: input.environment.publicUrl || 'https://cloudflare-preview.pages.dev',
      previewUrl: 'https://cloudflare-preview.pages.dev',
      deployedAt: new Date().toISOString(),
      diagnostics: []
    };
  }
}

