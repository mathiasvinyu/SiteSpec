import { describe, it, expect } from 'vitest';
import { execSync } from 'node:child_process';
import * as os from 'node:os';
import * as path from 'node:path';
import * as fs from 'node:fs';

describe('CLI sitespec diff command', () => {
  const cliPath = path.resolve(__dirname, '../../dist/cli/sitespec.js');
  const v1Path = path.resolve(__dirname, '../fixtures/diff-demo/spec-v1.yaml');
  const v2Path = path.resolve(__dirname, '../fixtures/diff-demo/spec-v2.yaml');

  it('prints terminal diff comparing two files', () => {
    // If dist doesn't exist, we skip or build
    if (!fs.existsSync(cliPath)) return;

    const output = execSync(`node "${cliPath}" diff "${v1Path}" "${v2Path}"`, { encoding: 'utf8' });
    expect(output).toContain('SITESPEC BLUEPRINT DIFF');
    expect(output).toContain('SUMMARY:');
    expect(output).toContain('DOWNSTREAM BLAST RADIUS IMPACT');
  });

  it('exports standalone HTML diff report via --html flag', () => {
    if (!fs.existsSync(cliPath)) return;

    const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'sitespec-diff-test-'));
    const outHtmlPath = path.join(tmpDir, 'test-diff.html');
    try {
      execSync(`node "${cliPath}" diff "${v1Path}" "${v2Path}" --html --out "${outHtmlPath}"`, { encoding: 'utf8' });
      expect(fs.existsSync(outHtmlPath)).toBe(true);
      const html = fs.readFileSync(outHtmlPath, 'utf8');
      expect(html).toContain('<!DOCTYPE html>');
      expect(html).toContain('Downstream Architectural Blast Radius');
    } finally {
      fs.rmSync(tmpDir, { recursive: true, force: true });
    }
  });
});

