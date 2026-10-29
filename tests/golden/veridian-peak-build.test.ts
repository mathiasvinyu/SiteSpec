import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import * as fs from 'node:fs';
import * as path from 'node:path';
import * as os from 'node:os';
import { execSync } from 'node:child_process';
import * as yaml from 'yaml';
import { generateAstroSite } from '../../packages/astro-generator/src/index.js';

describe('Phase 10 Golden Verification: veridian-peak-advisory.sitespec.yaml', () => {
  let tmpDir: string;

  beforeEach(() => {
    tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'sitespec-golden-veridian-'));
  });

  afterEach(() => {
    if (fs.existsSync(tmpDir)) {
      fs.rmSync(tmpDir, { recursive: true, force: true });
    }
  });

  it('compiles the full Veridian Peak Advisory specification into a complete Astro website that passes astro build', async () => {
    const rawExample = fs.readFileSync(
      path.resolve(__dirname, '../../examples/veridian-peak-advisory.sitespec.yaml'),
      'utf8'
    );
    const spec = yaml.parse(rawExample);

    const result = await generateAstroSite(spec, {
      outDir: tmpDir,
      projectName: 'veridian-peak-advisory-site'
    });

    expect(result.success).toBe(true);
    expect(result.routesGenerated.length).toBeGreaterThanOrEqual(4);
    expect(fs.existsSync(path.join(tmpDir, 'src/pages/index.astro'))).toBe(true);
    expect(fs.existsSync(path.join(tmpDir, 'src/pages/about.astro'))).toBe(true);
    expect(fs.existsSync(path.join(tmpDir, 'src/pages/services.astro'))).toBe(true);
    expect(fs.existsSync(path.join(tmpDir, 'src/pages/contact.astro'))).toBe(true);
    expect(fs.existsSync(path.join(tmpDir, 'src/styles/tokens.css'))).toBe(true);
    expect(fs.existsSync(path.join(tmpDir, 'src/components/registry/Hero.astro'))).toBe(true);
    expect(fs.existsSync(path.join(tmpDir, 'src/components/registry/FeatureGrid.astro'))).toBe(true);
    expect(fs.existsSync(path.join(tmpDir, 'src/components/registry/Testimonials.astro'))).toBe(true);
    expect(fs.existsSync(path.join(tmpDir, 'src/components/registry/FAQ.astro'))).toBe(true);
    expect(fs.existsSync(path.join(tmpDir, 'src/components/registry/CTA.astro'))).toBe(true);

    // Symlink node_modules for local build execution
    const rootNodeModules = path.resolve(__dirname, '../../node_modules');
    fs.symlinkSync(rootNodeModules, path.join(tmpDir, 'node_modules'), 'junction');

    // Run astro build with telemetry disabled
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
    expect(fs.existsSync(path.join(tmpDir, 'dist/about/index.html'))).toBe(true);
    expect(fs.existsSync(path.join(tmpDir, 'dist/services/index.html'))).toBe(true);
    expect(fs.existsSync(path.join(tmpDir, 'dist/contact/index.html'))).toBe(true);

    const indexHtml = fs.readFileSync(path.join(tmpDir, 'dist/index.html'), 'utf8');
    expect(indexHtml).toContain('Industrial Decarbonization');
    expect(indexHtml).toContain('SiteSpec');
  });
});

