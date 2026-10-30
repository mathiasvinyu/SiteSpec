import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import * as fs from 'node:fs';
import * as path from 'node:path';
import * as os from 'node:os';
import { runPackageStage } from '../../src/stages/package-stage.js';

describe('runPackageStage', () => {
  let tmpOutputDir: string;
  let tmpAstroDir: string;

  beforeEach(() => {
    tmpOutputDir = fs.mkdtempSync(path.join(os.tmpdir(), 'sitespec-pkg-out-'));
    tmpAstroDir = fs.mkdtempSync(path.join(os.tmpdir(), 'sitespec-astro-src-'));
    fs.writeFileSync(path.join(tmpAstroDir, 'package.json'), '{"name":"test-astro"}');
  });

  afterEach(() => {
    fs.rmSync(tmpOutputDir, { recursive: true, force: true });
    fs.rmSync(tmpAstroDir, { recursive: true, force: true });
  });

  it('assembles a complete .sitespec-pkg bundle with provenance and checksums', async () => {
    const result = await runPackageStage(
      {
        spec: { id: 'test-site', site: { title: 'Test Site' } },
        specHash: 'hash-1234',
        specId: 'test-site',
        outputDir: tmpOutputDir,
        environment: 'staging',
        astroProjectDir: tmpAstroDir,
        wordpressFiles: [{ path: 'plugin.php', content: '<?php echo 1;' }],
        acfFiles: [{ path: 'group_test.json', content: '{}' }],
        wpgraphqlFiles: [{ path: 'manifest.json', content: '{"entities":{}}' }],
        verificationReport: {
          timestamp: new Date().toISOString(),
          passed: true,
          totalChecks: 1,
          passedChecks: 1,
          failedChecks: 0,
          checks: [],
        },
      },
      {}
    );

    expect(result.output.packagePath).toBe(tmpOutputDir);
    expect(fs.existsSync(path.join(tmpOutputDir, 'manifest.json'))).toBe(true);
    expect(fs.existsSync(path.join(tmpOutputDir, 'sitespec.snapshot.json'))).toBe(true);
    expect(fs.existsSync(path.join(tmpOutputDir, 'verification-report.json'))).toBe(true);
    expect(fs.existsSync(path.join(tmpOutputDir, 'frontend/package.json'))).toBe(true);
    expect(fs.existsSync(path.join(tmpOutputDir, 'cms/wordpress/plugin.php'))).toBe(true);

    const manifest = JSON.parse(
      fs.readFileSync(path.join(tmpOutputDir, 'manifest.json'), 'utf-8')
    );
    expect(manifest.specProvenance.siteId).toBe('test-site');
    expect(manifest.specProvenance.specHash).toBe('hash-1234');
    expect(manifest.checksums['frontend/package.json']).toBeDefined();
  });
});

