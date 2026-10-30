import { describe, it, expect } from 'vitest';
import * as path from 'node:path';
import { runValidateStage } from '../../src/stages/validate-stage.js';

describe('runValidateStage', () => {
  it('validates a valid canonical SiteSpec fixture', async () => {
    const validFixturePath = path.resolve(
      __dirname,
      '../fixtures/valid-spec.json'
    );

    const result = await runValidateStage({ specPath: validFixturePath }, {});
    expect(result.output.specId).toBeDefined();
    expect(result.output.specHash).toMatch(/^[a-f0-9]{64}$/);
    expect(result.diagnostics?.some((d) => d.level === 'error')).toBe(false);
  });

  it('fails with diagnostics when spec file does not exist', async () => {
    await expect(
      runValidateStage({ specPath: '/non/existent/spec.json' }, {})
    ).rejects.toThrow(/not found/);
  });
});
