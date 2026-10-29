import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import * as fs from 'node:fs';
import * as path from 'node:path';
import * as os from 'node:os';
import * as yaml from 'yaml';
import { generateAstroSite } from '../../packages/astro-generator/src/index.js';

describe('User Story 1: Home Page Generation', () => {
  let tmpDir: string;

  beforeEach(() => {
    tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'sitespec-astro-test-'));
  });

  afterEach(() => {
    if (fs.existsSync(tmpDir)) {
      fs.rmSync(tmpDir, { recursive: true, force: true });
    }
  });

  it('generates a complete Astro project with an index.astro home page', async () => {
    const rawExample = fs.readFileSync(
      path.resolve(__dirname, '../../examples/veridian-peak-advisory.sitespec.yaml'),
      'utf8'
    );
    const spec = yaml.parse(rawExample);

    const result = await generateAstroSite(spec, {
      outDir: tmpDir,
      projectName: 'test-veridian-site'
    });

    expect(result.success).toBe(true);
    expect(result.routesGenerated).toContain('/');
    expect(fs.existsSync(path.join(tmpDir, 'astro.config.mjs'))).toBe(true);
    expect(fs.existsSync(path.join(tmpDir, 'package.json'))).toBe(true);
    expect(fs.existsSync(path.join(tmpDir, 'src/pages/index.astro'))).toBe(true);
    expect(fs.existsSync(path.join(tmpDir, 'src/layouts/DefaultLayout.astro'))).toBe(true);
    expect(fs.existsSync(path.join(tmpDir, 'src/styles/tokens.css'))).toBe(true);
    expect(fs.existsSync(path.join(tmpDir, '.sitespec-manifest.json'))).toBe(true);

    const indexContent = fs.readFileSync(path.join(tmpDir, 'src/pages/index.astro'), 'utf8');
    expect(indexContent).toContain("import Layout from '../layouts/DefaultLayout.astro'");
  });
});

