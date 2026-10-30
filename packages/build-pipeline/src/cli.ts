#!/usr/bin/env node
import { Command } from 'commander';
import * as path from 'node:path';
import { BuildPipelineOrchestrator } from './orchestrator.js';

const program = new Command();

program
  .name('sitespec-pipeline')
  .description('Deterministic Build & Deployment Pipeline CLI for SiteSpec')
  .version('1.0.0');

program
  .command('build')
  .description('Build and package a SiteSpec into a deployable .sitespec-pkg bundle (pre-deployment MVP)')
  .requiredOption('-s, --spec <path>', 'Path to canonical SiteSpec JSON or YAML')
  .option('-o, --out <path>', 'Output directory for site package', '.sitespec-pkg')
  .option('-e, --env <tier>', 'Target environment tier (development, staging, production)', 'staging')
  .action(async (options) => {
    try {
      const orchestrator = new BuildPipelineOrchestrator();
      const result = await orchestrator.run({
        specPath: path.resolve(process.cwd(), options.spec),
        outputDir: path.resolve(process.cwd(), options.out),
        environment: options.env,
        skipDeploy: true,
      });

      if (result.status === 'succeeded') {
        console.log(`\n✅ Build & packaging succeeded in ${result.totalDurationMs}ms!`);
        console.log(`📦 Package emitted to: ${result.packagePath}`);
        console.log(`📋 Verification Report: ${result.verificationReport?.passed ? 'PASSED' : 'FAILED'}`);
        process.exit(0);
      } else {
        console.error(`\n❌ Build pipeline failed in stage: ${result.stages[result.stages.length - 1]?.stage}`);
        for (const stage of result.stages) {
          for (const diag of stage.diagnostics.filter((d) => d.level === 'error')) {
            console.error(`  - [${stage.stage}] ${diag.code}: ${diag.message}`);
          }
        }
        process.exit(1);
      }
    } catch (err: any) {
      console.error(`\n❌ Pipeline execution exception: ${err.message}`);
      process.exit(1);
    }
  });

program
  .command('run')
  .description('Execute end-to-end build and deployment to a target provider')
  .requiredOption('-s, --spec <path>', 'Path to canonical SiteSpec JSON or YAML')
  .option('-o, --out <path>', 'Output directory for site package', '.sitespec-pkg')
  .option('-e, --env <tier>', 'Target environment tier (development, staging, production)', 'production')
  .option('-d, --deploy <provider>', 'Deployment provider (e.g. cloudflare-pages)', 'cloudflare-pages')
  .option('--dry-run', 'Execute deployment dry-run without mutating live site', false)
  .action(async (options) => {
    try {
      const orchestrator = new BuildPipelineOrchestrator();
      const result = await orchestrator.run({
        specPath: path.resolve(process.cwd(), options.spec),
        outputDir: path.resolve(process.cwd(), options.out),
        environment: options.env,
        deploymentProvider: options.deploy,
        dryRun: options.dryRun,
        skipDeploy: false,
      });

      if (result.status === 'succeeded') {
        console.log(`\n✅ End-to-end pipeline succeeded in ${result.totalDurationMs}ms!`);
        if (result.deploymentResult) {
          console.log(`🚀 Deployment [${result.deploymentResult.provider}]: ${result.deploymentResult.status}`);
          console.log(`🔗 Live URL: ${result.deploymentResult.url}`);
        }
        process.exit(0);
      } else {
        console.error(`\n❌ Deployment pipeline failed: ${result.stages[result.stages.length - 1]?.stage}`);
        for (const stage of result.stages) {
          for (const diag of stage.diagnostics.filter((d) => d.level === 'error')) {
            console.error(`  - [${stage.stage}] ${diag.code}: ${diag.message}`);
          }
        }
        process.exit(1);
      }
    } catch (err: any) {
      console.error(`\n❌ Pipeline execution exception: ${err.message}`);
      process.exit(1);
    }
  });

program.parse(process.argv);
