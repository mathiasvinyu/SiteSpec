import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import * as fs from 'node:fs';
import * as path from 'node:path';
import * as os from 'node:os';
import { runGenerateAstroStage } from '../../src/stages/generate-astro-stage.js';

describe('runGenerateAstroStage', () => {
  let tmpDir: string;

  beforeEach(() => {
    tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'sitespec-astro-stage-'));
  });

  afterEach(() => {
    fs.rmSync(tmpDir, { recursive: true, force: true });
  });

  it('generates Astro project files into target directory', async () => {
    const fixturePath = path.resolve(__dirname, '../fixtures/valid-spec.json');
    const spec = JSON.parse(fs.readFileSync(fixturePath, 'utf-8'));

    const result = await runGenerateAstroStage(
      {
        spec,
        targetDir: tmpDir,
      },
      {}
    );

    expect(result.diagnostics?.some((d) => d.level === 'error')).toBe(false);
    expect(result.output.filesGenerated).toBeGreaterThan(0);
    expect(fs.existsSync(path.join(tmpDir, 'package.json'))).toBe(true);
    expect(fs.existsSync(path.join(tmpDir, 'src/pages/index.astro'))).toBe(true);
  });
});
