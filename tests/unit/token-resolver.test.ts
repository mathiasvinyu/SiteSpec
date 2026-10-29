import { describe, it, expect } from 'vitest';
import * as fs from 'node:fs';
import * as path from 'node:path';
import * as yaml from 'yaml';
import { resolveTokensToCss } from '../../packages/astro-generator/src/pipeline/02-resolve-tokens.js';

describe('User Story 5: Design Token Compilation', () => {
  it('maps palette, semantic, typography, and spacing tokens to CSS variables', () => {
    const rawExample = fs.readFileSync(
      path.resolve(__dirname, '../../examples/veridian-peak-advisory.sitespec.yaml'),
      'utf8'
    );
    const spec = yaml.parse(rawExample);
    const css = resolveTokensToCss(spec);

    expect(css).toContain(':root {');
    expect(css).toContain('--color-');
    expect(css).toContain('--font-');
    expect(css).toContain('--space-');
    expect(css).toContain('}');
  });
});

