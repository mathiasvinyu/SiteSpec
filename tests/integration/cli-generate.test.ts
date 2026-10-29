import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import * as fs from 'node:fs';
import * as path from 'node:path';
import * as os from 'node:os';
import { execSync } from 'node:child_process';

describe('User Story 7: CLI Integration', () => {
  let tmpDir: string;

  beforeEach(() => {
    tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'sitespec-cli-gen-'));
  });

  afterEach(() => {
    if (fs.existsSync(tmpDir)) {
      fs.rmSync(tmpDir, { recursive: true, force: true });
    }
  });

  it('runs sitespec generate from CLI successfully', () => {
    const cliPath = path.resolve(__dirname, '../../dist/cli/sitespec.js');
    const specPath = path.resolve(__dirname, '../../examples/veridian-peak-advisory.sitespec.yaml');

    const output = execSync(
      `node "${cliPath}" generate "${specPath}" --target astro --out-dir "${tmpDir}"`,
      { encoding: 'utf8' }
    );

    expect(output).toContain('Generated Astro site at');
    expect(fs.existsSync(path.join(tmpDir, 'src/pages/index.astro'))).toBe(true);
    expect(fs.existsSync(path.join(tmpDir, '.sitespec-manifest.json'))).toBe(true);
  });
});

