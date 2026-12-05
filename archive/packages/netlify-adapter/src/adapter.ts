import type {
  DeploymentAdapter,
  DeploymentCapabilities,
  DeploymentInput,
  DeploymentResult,
  AdapterValidationResult,
  DiagnosticItem
} from '@sitespec/adapter-framework';
import { generateNetlifyConfig } from './packager.js';

export class NetlifyDeploymentAdapter implements DeploymentAdapter {
  public readonly id = 'netlify';
  public readonly name = 'Netlify Deployment Adapter';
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
    const netlifyConfig = generateNetlifyConfig();
    return {
      packagePath: input.outDir,
      manifest: {
        provider: this.id,
        config: netlifyConfig,
        timestamp: new Date().toISOString()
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

    const host = input.environment.publicUrl || 'https://sitespec-deploy.netlify.app';
    return {
      deploymentId: `ntl-${Date.now()}`,
      provider: this.id,
      status: 'success',
      url: host,
      previewUrl: 'https://sitespec-preview.netlify.app',
      deployedAt: new Date().toISOString(),
      diagnostics: [],
      metadata: {
        publishDir: 'dist'
      }
    };
  }
}

