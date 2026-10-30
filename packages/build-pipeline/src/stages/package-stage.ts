import * as fs from 'node:fs';
import * as path from 'node:path';
import {
  BuildPackageManifest,
  EnvironmentTier,
  VerificationReport,
  StageDiagnostic,
} from '../types.js';
import { StageFunction } from '../orchestrator/stage-runner.js';
import { computeDirectoryChecksums, computeStringSha256 } from '../packaging/checksum.js';

export interface PackageStageInput {
  spec: any;
  specHash: string;
  specId: string;
  outputDir: string;
  environment: EnvironmentTier;
  astroProjectDir: string;
  wordpressFiles: Array<{ path: string; content: string }>;
  acfFiles: Array<{ path: string; content: string }>;
  wpgraphqlFiles: Array<{ path: string; content: string }>;
  verificationReport: VerificationReport;
}

export interface PackageStageOutput {
  packagePath: string;
  manifest: BuildPackageManifest;
}

export const runPackageStage: StageFunction<PackageStageInput, PackageStageOutput> = async (
  input
) => {
  const diagnostics: StageDiagnostic[] = [];
  const pkgDir = path.resolve(input.outputDir);

  if (fs.existsSync(pkgDir)) {
    fs.rmSync(pkgDir, { recursive: true, force: true });
  }
  fs.mkdirSync(pkgDir, { recursive: true });

  // 1. Write immutable canonical spec snapshot
  const snapshotPath = path.join(pkgDir, 'sitespec.snapshot.json');
  fs.writeFileSync(snapshotPath, JSON.stringify(input.spec, null, 2), 'utf-8');

  // 2. Write CMS artifacts
  const cmsDir = path.join(pkgDir, 'cms');
  fs.mkdirSync(cmsDir, { recursive: true });

  const wpDir = path.join(cmsDir, 'wordpress');
  for (const f of input.wordpressFiles) {
    const dest = path.join(wpDir, f.path);
    fs.mkdirSync(path.dirname(dest), { recursive: true });
    fs.writeFileSync(dest, f.content, 'utf-8');
  }

  const acfDir = path.join(cmsDir, 'acf');
  for (const f of input.acfFiles) {
    const dest = path.join(acfDir, f.path);
    fs.mkdirSync(path.dirname(dest), { recursive: true });
    fs.writeFileSync(dest, f.content, 'utf-8');
  }

  const gqlDir = path.join(cmsDir, 'wpgraphql');
  for (const f of input.wpgraphqlFiles) {
    const dest = path.join(gqlDir, f.path);
    fs.mkdirSync(path.dirname(dest), { recursive: true });
    fs.writeFileSync(dest, f.content, 'utf-8');
  }

  // 3. Write frontend project artifacts
  const frontendDir = path.join(pkgDir, 'frontend');
  fs.cpSync(input.astroProjectDir, frontendDir, { recursive: true });

  // 4. Write verification report
  const reportPath = path.join(pkgDir, 'verification-report.json');
  fs.writeFileSync(reportPath, JSON.stringify(input.verificationReport, null, 2), 'utf-8');

  // 5. Compute checksums
  const checksums = computeDirectoryChecksums(pkgDir);

  // 6. Build Manifest
  const manifest: BuildPackageManifest = {
    manifestVersion: '1.0.0',
    specProvenance: {
      siteId: input.specId,
      siteTitle: input.spec.site?.title || input.specId,
      specVersion: input.spec.specVersion || '1.0.0',
      specHash: input.specHash || computeStringSha256(JSON.stringify(input.spec)),
      timestamp: new Date().toISOString(),
    },
    generatorVersions: {
      buildPipeline: '1.0.0',
      validationEngine: '1.0.0',
      wordpressAdapter: '1.0.0',
      acfAdapter: '1.0.0',
      wpgraphqlAdapter: '1.0.0',
      astroGenerator: '1.0.0',
    },
    environment: input.environment,
    buildOutputs: {
      frontendDir: 'frontend',
      cmsDir: 'cms',
      verificationReportFile: 'verification-report.json',
    },
    checksums,
  };

  const manifestPath = path.join(pkgDir, 'manifest.json');
  fs.writeFileSync(manifestPath, JSON.stringify(manifest, null, 2), 'utf-8');

  return {
    output: {
      packagePath: pkgDir,
      manifest,
    },
    diagnostics,
  };
};

