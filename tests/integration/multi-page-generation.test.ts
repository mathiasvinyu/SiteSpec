import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import * as fs from 'node:fs';
import * as path from 'node:path';
import * as os from 'node:os';
import * as yaml from 'yaml';
import { generateAstroSite } from '../../packages/astro-generator/src/index.js';

describe('User Story 2: Multi-Page Astro File Generation', () => {
  let tmpDir: string;

  beforeEach(() => {
    tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'sitespec-astro-multipage-'));
  });

  afterEach(() => {
    if (fs.existsSync(tmpDir)) {
      fs.rmSync(tmpDir, { recursive: true, force: true });
    }
  });

  it('generates all pages from SiteSpec with their corresponding layouts', async () => {
    const rawExample = fs.readFileSync(
      path.resolve(__dirname, '../../examples/veridian-peak-advisory.sitespec.yaml'),
      'utf8'
    );
    const spec = yaml.parse(rawExample);

    const result = await generateAstroSite(spec, {
      outDir: tmpDir
    });

    expect(result.success).toBe(true);
    expect(fs.existsSync(path.join(tmpDir, 'src/pages/index.astro'))).toBe(true);
    expect(fs.existsSync(path.join(tmpDir, 'src/pages/about.astro'))).toBe(true);
    expect(fs.existsSync(path.join(tmpDir, 'src/pages/services.astro'))).toBe(true);
    expect(fs.existsSync(path.join(tmpDir, 'src/pages/contact.astro'))).toBe(true);
    expect(fs.existsSync(path.join(tmpDir, 'src/layouts/LandingLayout.astro'))).toBe(true);
    expect(fs.existsSync(path.join(tmpDir, 'src/layouts/ContentLayout.astro'))).toBe(true);
  });
});

