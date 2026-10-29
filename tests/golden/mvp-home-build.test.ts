import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import * as fs from 'node:fs';
import * as path from 'node:path';
import * as os from 'node:os';
import { execSync } from 'node:child_process';
import * as yaml from 'yaml';
import { generateAstroSite } from '../../packages/astro-generator/src/index.js';

describe('User Story 1 MVP Build: astro build on generated Home Page', () => {
  let tmpDir: string;

  beforeEach(() => {
    tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'sitespec-astro-mvp-build-'));
  });

  afterEach(() => {
    if (fs.existsSync(tmpDir)) {
      fs.rmSync(tmpDir, { recursive: true, force: true });
    }
  });

  it('generates a minimal Home Page project and compiles successfully with astro build', async () => {
    const rawExample = fs.readFileSync(
      path.resolve(__dirname, '../../examples/veridian-peak-advisory.sitespec.yaml'),
      'utf8'
    );
    const fullSpec = yaml.parse(rawExample);

    const result = await generateAstroSite(fullSpec, {
      outDir: tmpDir,
      projectName: 'mvp-home-site'
    });

    if (!result.success) {
      console.error('Generation diagnostics:', result.diagnostics);
    }

    expect(result.success).toBe(true);
    expect(fs.existsSync(path.join(tmpDir, 'src/pages/index.astro'))).toBe(true);

    // Symlink root node_modules into tmpDir so astro can build without a fresh install
    const rootNodeModules = path.resolve(__dirname, '../../node_modules');
    fs.symlinkSync(rootNodeModules, path.join(tmpDir, 'node_modules'), 'junction');

    // Run astro build inside the generated project with telemetry disabled
    const buildOutput = execSync('npx astro build', {
      cwd: tmpDir,
      encoding: 'utf8',
      env: {
        ...process.env,
        ASTRO_TELEMETRY_DISABLED: '1'
      }
    });

    expect(buildOutput).toContain('Complete!');
    expect(fs.existsSync(path.join(tmpDir, 'dist/index.html'))).toBe(true);

    const html = fs.readFileSync(path.join(tmpDir, 'dist/index.html'), 'utf8');
    expect(html.toLowerCase()).toContain('<!doctype html>');
    expect(html).toContain('<meta charset="utf-8"');
    expect(html).toContain('Industrial Decarbonization');
  });
});
