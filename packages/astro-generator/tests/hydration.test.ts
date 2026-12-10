import { describe, it, expect } from 'vitest';
import * as fs from 'node:fs';
import * as path from 'node:path';
import { generateAstroSite } from '../src/generator.js';
import { parseSiteSpec } from '@sitespec/core';

describe('Astro Generator Hydration & Zero-Empty-State Route Generation', () => {
  const examplePath = path.resolve(process.cwd(), 'tests/fixtures/golden-veridian-peak.sitespec.yaml');
  const spec = parseSiteSpec(fs.readFileSync(examplePath, 'utf8')) as any;

  it('generates populated static paths snippet and mock-content dataset', async () => {
    const outDir = path.resolve('tmp/test-hydration-output');
    if (fs.existsSync(outDir)) {
      fs.rmSync(outDir, { recursive: true, force: true });
    }
    const result = await generateAstroSite(spec, { outDir, mode: 'clean' });

    expect(result.success).toBe(true);
    expect(fs.existsSync(path.join(outDir, 'src/data/mock-content.json'))).toBe(true);

    const mockDataRaw = fs.readFileSync(path.join(outDir, 'src/data/mock-content.json'), 'utf8');
    const mockData = JSON.parse(mockDataRaw);
    expect(mockData).toBeDefined();

    // Verify dynamic routes have getStaticPaths generated
    const detailRoute = result.filesWritten.find(f => f.includes('[slug].astro') || f.includes('{slug}.astro'));
    if (detailRoute) {
      const detailContent = fs.readFileSync(path.join(outDir, detailRoute), 'utf8');
      expect(detailContent).toContain('export async function getStaticPaths()');
    }
  });
});
