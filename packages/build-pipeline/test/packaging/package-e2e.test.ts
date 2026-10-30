import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import * as fs from 'node:fs';
import * as path from 'node:path';
import * as os from 'node:os';
import { BuildPipelineOrchestrator } from '../../src/orchestrator.js';

describe('BuildPipelineOrchestrator - MVP Pre-Deployment Milestone', () => {
  let tmpOutputDir: string;

  beforeEach(() => {
    tmpOutputDir = fs.mkdtempSync(path.join(os.tmpdir(), 'sitespec-mvp-e2e-'));
  });

  afterEach(() => {
    fs.rmSync(tmpOutputDir, { recursive: true, force: true });
  });

  it('orchestrates SiteSpec -> Validate -> Generate All -> Verify -> Package end-to-end', async () => {
    const fixturePath = path.resolve(__dirname, '../fixtures/valid-spec.json');
    const orchestrator = new BuildPipelineOrchestrator();

    const result = await orchestrator.run({
      specPath: fixturePath,
      outputDir: tmpOutputDir,
      environment: 'staging',
      skipDeploy: true,
    });

    expect(result.status).toBe('succeeded');
    expect(result.specId).toBeDefined();
    expect(result.packagePath).toBe(tmpOutputDir);
    expect(result.verificationReport?.passed).toBe(true);
    expect(result.stages.map((s) => s.stage)).toEqual([
      'validate',
      'generate-cms',
      'generate-astro',
      'verify',
      'package',
    ]);

    // Check emitted .sitespec-pkg directory
    expect(fs.existsSync(path.join(tmpOutputDir, 'manifest.json'))).toBe(true);
    expect(fs.existsSync(path.join(tmpOutputDir, 'sitespec.snapshot.json'))).toBe(true);
    expect(fs.existsSync(path.join(tmpOutputDir, 'verification-report.json'))).toBe(true);
    expect(fs.existsSync(path.join(tmpOutputDir, 'cms/wordpress'))).toBe(true);
    expect(fs.existsSync(path.join(tmpOutputDir, 'cms/acf'))).toBe(true);
    expect(fs.existsSync(path.join(tmpOutputDir, 'cms/wpgraphql'))).toBe(true);
    expect(fs.existsSync(path.join(tmpOutputDir, 'frontend/package.json'))).toBe(true);
  });
});

