import * as os from 'node:os';
import * as fs from 'node:fs';
import * as path from 'node:path';
import { defaultDeploymentRegistry } from '@sitespec/deployment-adapter';
import { registerCloudflareAdapter } from '@sitespec/cloudflare-adapter';
import {
  PipelineConfig,
  PipelineExecutionResult,
  StageResult,
  StageDiagnostic,
  PipelineConfigSchema,
} from './types.js';
import { StageRunner } from './orchestrator/stage-runner.js';
import { runValidateStage } from './stages/validate-stage.js';
import { runGenerateCMSStage } from './stages/generate-cms-stage.js';
import { runGenerateAstroStage } from './stages/generate-astro-stage.js';
import { runVerifyStage } from './stages/verify-stage.js';
import { runPackageStage } from './stages/package-stage.js';
import { runDeployStage } from './stages/deploy-stage.js';
import { loadEnvironmentConfig } from './environment/env-loader.js';
import { WorkspaceCleaner } from './orchestrator/cleaner.js';
import { CacheManager } from './orchestrator/cache-manager.js';

export class BuildPipelineOrchestrator {
  constructor() {
    registerCloudflareAdapter();
  }

  async run(rawConfig: Partial<PipelineConfig>): Promise<PipelineExecutionResult> {
    const config = PipelineConfigSchema.parse(rawConfig);
    const runId = `run-${Date.now()}`;
    const startedAt = new Date().toISOString();
    const startTime = Date.now();
    const stages: StageResult[] = [];

    const tempWorkDir = fs.mkdtempSync(path.join(os.tmpdir(), `sitespec-work-${runId}-`));

    if (config.clean && config.outputDir) {
      WorkspaceCleaner.cleanDirectory(path.resolve(config.outputDir));
    }

    try {
      // Load environment config
      const envConfig = loadEnvironmentConfig({
        environment: config.environment,
      });

      // Stage 1: Validate Spec
      const validateResult = await StageRunner.runStage(
        'validate',
        runValidateStage,
        { specPath: config.specPath },
        {}
      );
      stages.push(validateResult);
      if (validateResult.status === 'failed') {
        return this.createFailureResult(runId, startedAt, startTime, stages, 'unknown');
      }

      const { spec, specHash, specId } = validateResult.output!;

      // Stage 2: Generate CMS
      const cmsResult = await StageRunner.runStage(
        'generate-cms',
        runGenerateCMSStage,
        { spec },
        {}
      );
      stages.push(cmsResult);
      if (cmsResult.status === 'failed') {
        return this.createFailureResult(runId, startedAt, startTime, stages, specId, specHash);
      }

      const { wordpressFiles, acfFiles, wpgraphqlFiles } = cmsResult.output!;

      // Stage 3: Generate Astro
      const astroWorkDir = path.join(tempWorkDir, 'astro');
      fs.mkdirSync(astroWorkDir, { recursive: true });

      const astroResult = await StageRunner.runStage(
        'generate-astro',
        runGenerateAstroStage,
        { spec, targetDir: astroWorkDir },
        {}
      );
      stages.push(astroResult);
      if (astroResult.status === 'failed') {
        return this.createFailureResult(runId, startedAt, startTime, stages, specId, specHash);
      }

      // Stage 4: Verify
      const verifyResult = await StageRunner.runStage(
        'verify',
        runVerifyStage,
        {
          spec,
          astroProjectDir: astroWorkDir,
          wpgraphqlFiles,
          wordpressFiles,
          acfFiles,
        },
        {}
      );
      stages.push(verifyResult);
      if (verifyResult.status === 'failed') {
        return this.createFailureResult(
          runId,
          startedAt,
          startTime,
          stages,
          specId,
          specHash,
          verifyResult.output?.report
        );
      }

      // Stage 5: Package
      const packageResult = await StageRunner.runStage(
        'package',
        runPackageStage,
        {
          spec,
          specHash,
          specId,
          outputDir: config.outputDir,
          environment: config.environment,
          astroProjectDir: astroWorkDir,
          wordpressFiles,
          acfFiles,
          wpgraphqlFiles,
          verificationReport: verifyResult.output!.report,
        },
        {}
      );
      stages.push(packageResult);
      if (packageResult.status === 'failed') {
        return this.createFailureResult(
          runId,
          startedAt,
          startTime,
          stages,
          specId,
          specHash,
          verifyResult.output?.report
        );
      }

      const { packagePath, manifest } = packageResult.output!;

      // Stage 6: Deploy (Optional / Gated by skipDeploy)
      let deploymentResult: any = undefined;
      if (!config.skipDeploy && config.deploymentProvider) {
        const deployStageResult = await StageRunner.runStage(
          'deploy',
          runDeployStage,
          {
            packagePath,
            manifest,
            environment: envConfig,
            providerId: config.deploymentProvider,
            dryRun: config.dryRun,
          },
          {}
        );
        stages.push(deployStageResult);
        deploymentResult = deployStageResult.output;
        if (deployStageResult.status === 'failed') {
          return this.createFailureResult(
            runId,
            startedAt,
            startTime,
            stages,
            specId,
            specHash,
            verifyResult.output?.report,
            packagePath,
            deploymentResult
          );
        }
      }

      return {
        runId,
        specId,
        specHash,
        environment: config.environment,
        status: 'succeeded',
        startedAt,
        completedAt: new Date().toISOString(),
        totalDurationMs: Date.now() - startTime,
        stages,
        packagePath,
        verificationReport: verifyResult.output?.report,
        deploymentResult,
      };
    } finally {
      // Clean up temporary workspace
      try {
        fs.rmSync(tempWorkDir, { recursive: true, force: true });
      } catch {
        // ignore cleanup error
      }
    }
  }

  private createFailureResult(
    runId: string,
    startedAt: string,
    startTime: number,
    stages: StageResult[],
    specId: string,
    specHash: string = '',
    verificationReport?: any,
    packagePath?: string,
    deploymentResult?: any
  ): PipelineExecutionResult {
    return {
      runId,
      specId,
      specHash,
      environment: 'staging',
      status: 'failed',
      startedAt,
      completedAt: new Date().toISOString(),
      totalDurationMs: Date.now() - startTime,
      stages,
      packagePath,
      verificationReport,
      deploymentResult,
    };
  }
}
