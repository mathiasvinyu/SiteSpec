import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import * as fs from 'node:fs';
import * as path from 'node:path';
import * as os from 'node:os';
import { BuildPipelineOrchestrator } from '../../src/orchestrator.js';

describe('Deterministic Builds & Regeneration', () => {
  let tmpOut1: string;
  let tmpOut2: string;

  beforeEach(() => {
    tmpOut1 = fs.mkdtempSync(path.join(os.tmpdir(), 'sitespec-det-1-'));
    tmpOut2 = fs.mkdtempSync(path.join(os.tmpdir(), 'sitespec-det-2-'));
  });

  afterEach(() => {
    fs.rmSync(tmpOut1, { recursive: true, force: true });
    fs.rmSync(tmpOut2, { recursive: true, force: true });
  });

  it('produces structurally and semantically identical outputs from identical SiteSpec', async () => {
    const fixturePath = path.resolve(__dirname, '../fixtures/valid-spec.json');
    const orchestrator = new BuildPipelineOrchestrator();

    const run1 = await orchestrator.run({
      specPath: fixturePath,
      outputDir: tmpOut1,
      environment: 'staging',
      skipDeploy: true,
      clean: true,
    });

    const run2 = await orchestrator.run({
      specPath: fixturePath,
      outputDir: tmpOut2,
      environment: 'staging',
      skipDeploy: true,
      clean: true,
    });

    expect(run1.status).toBe('succeeded');
    expect(run2.status).toBe('succeeded');
    expect(run1.specHash).toBe(run2.specHash);

    const m1 = JSON.parse(fs.readFileSync(path.join(tmpOut1, 'manifest.json'), 'utf-8'));
    const m2 = JSON.parse(fs.readFileSync(path.join(tmpOut2, 'manifest.json'), 'utf-8'));

    expect(m1.specProvenance.specHash).toBe(m2.specProvenance.specHash);
    expect(Object.keys(m1.checksums).sort()).toEqual(Object.keys(m2.checksums).sort());
  });
});

