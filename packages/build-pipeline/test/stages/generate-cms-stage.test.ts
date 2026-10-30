import { describe, it, expect } from 'vitest';
import * as fs from 'node:fs';
import * as path from 'node:path';
import { runGenerateCMSStage } from '../../src/stages/generate-cms-stage.js';

describe('runGenerateCMSStage', () => {
  it('generates WordPress, ACF, and WPGraphQL artifacts from valid SiteSpec', async () => {
    const fixturePath = path.resolve(__dirname, '../fixtures/valid-spec.json');
    const spec = JSON.parse(fs.readFileSync(fixturePath, 'utf-8'));

    const result = await runGenerateCMSStage({ spec }, {});

    expect(result.diagnostics?.some((d) => d.level === 'error')).toBe(false);
    expect(result.output.wordpressFiles.length).toBeGreaterThan(0);
    expect(result.output.acfFiles.length).toBeGreaterThan(0);
    expect(result.output.wpgraphqlFiles.length).toBeGreaterThan(0);
    expect(result.output.totalFiles).toBe(
      result.output.wordpressFiles.length +
        result.output.acfFiles.length +
        result.output.wpgraphqlFiles.length
    );
  });
});

