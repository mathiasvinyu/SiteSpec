import {
  defaultDeploymentRegistry,
  DeploymentInput,
  DeploymentResult,
  EnvironmentConfig,
  BuildPackageManifest,
} from '@sitespec/deployment-adapter';
import { StageFunction } from '../orchestrator/stage-runner.js';
import { StageDiagnostic } from '../types.js';

export interface DeployStageInput {
  packagePath: string;
  manifest: BuildPackageManifest;
  environment: EnvironmentConfig;
  providerId: string;
  dryRun?: boolean;
}

export const runDeployStage: StageFunction<DeployStageInput, DeploymentResult> = async (
  input
) => {
  const diagnostics: StageDiagnostic[] = [];
  const adapter = defaultDeploymentRegistry.get(input.providerId);

  if (!adapter) {
    const errorMsg = `No deployment adapter registered for provider: ${input.providerId}. Registered: ${defaultDeploymentRegistry.list().join(', ')}`;
    diagnostics.push({
      level: 'error',
      code: 'UNKNOWN_DEPLOYMENT_PROVIDER',
      message: errorMsg,
    });
    return {
      output: {
        deploymentId: 'failed',
        provider: input.providerId,
        url: '',
        status: 'failed',
        deployedAt: new Date().toISOString(),
        errorMessage: errorMsg,
      },
      diagnostics,
    };
  }

  // Validate configuration before deployment
  const validation = await adapter.validateConfig(input.environment);
  if (!validation.valid) {
    for (const err of validation.errors) {
      diagnostics.push({
        level: 'error',
        code: 'DEPLOY_CONFIG_INVALID',
        message: err,
      });
    }
    return {
      output: {
        deploymentId: 'failed',
        provider: input.providerId,
        url: '',
        status: 'failed',
        deployedAt: new Date().toISOString(),
        errorMessage: validation.errors.join('; '),
      },
      diagnostics,
    };
  }

  try {
    const deploymentInput: DeploymentInput = {
      packagePath: input.packagePath,
      manifest: input.manifest,
      environment: input.environment,
      dryRun: input.dryRun,
    };

    const res = await adapter.deploy(deploymentInput);
    if (res.status === 'failed') {
      diagnostics.push({
        level: 'error',
        code: 'DEPLOY_FAILED',
        message: res.errorMessage || 'Deployment failed',
      });
    }

    return {
      output: res,
      diagnostics,
    };
  } catch (err: any) {
    diagnostics.push({
      level: 'error',
      code: 'DEPLOY_EXCEPTION',
      message: err.message || String(err),
    });

    return {
      output: {
        deploymentId: 'failed',
        provider: input.providerId,
        url: '',
        status: 'failed',
        deployedAt: new Date().toISOString(),
        errorMessage: err.message,
      },
      diagnostics,
    };
  }
};

