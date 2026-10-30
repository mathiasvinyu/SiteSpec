import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import * as fs from 'node:fs';
import * as path from 'node:path';
import * as os from 'node:os';
import { runVerifyStage } from '../../src/stages/verify-stage.js';

describe('runVerifyStage', () => {
  let tmpDir: string;

  beforeEach(() => {
    tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'sitespec-verify-stage-'));
  });

  afterEach(() => {
    fs.rmSync(tmpDir, { recursive: true, force: true });
  });

  it('fails when Astro project files are missing', async () => {
    const result = await runVerifyStage(
      {
        spec: {},
        astroProjectDir: tmpDir,
        wpgraphqlFiles: [],
        wordpressFiles: [],
        acfFiles: [],
      },
      {}
    );

    expect(result.output.report.passed).toBe(false);
    expect(result.diagnostics?.some((d) => d.level === 'error')).toBe(true);
  });

  it('passes when all verification criteria are met', async () => {
    fs.writeFileSync(path.join(tmpDir, 'package.json'), '{}');
    fs.writeFileSync(path.join(tmpDir, 'astro.config.mjs'), 'export default {}');
    const pagesDir = path.join(tmpDir, 'src/pages');
    fs.mkdirSync(pagesDir, { recursive: true });
    fs.writeFileSync(path.join(pagesDir, 'index.astro'), '---');

    const result = await runVerifyStage(
      {
        spec: { contentModel: { contentTypes: [] } },
        astroProjectDir: tmpDir,
        wpgraphqlFiles: [
          {
            path: 'manifest.json',
            content: JSON.stringify({ entities: {} }),
          },
        ],
        wordpressFiles: [{ path: 'test.php', content: '<?php' }],
        acfFiles: [{ path: 'test.json', content: '{}' }],
      },
      {}
    );

    expect(result.output.report.passed).toBe(true);
    expect(result.diagnostics?.some((d) => d.level === 'error')).toBe(false);
  });
});

