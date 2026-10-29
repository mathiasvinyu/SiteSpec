import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import * as fs from 'node:fs';
import * as path from 'node:path';
import * as os from 'node:os';
import * as yaml from 'yaml';
import { generateAstroSite } from '../../packages/astro-generator/src/index.js';

describe('User Story 7: Idempotent Regeneration & Clean Sync', () => {
  let tmpDir: string;

  beforeEach(() => {
    tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'sitespec-astro-sync-'));
  });

  afterEach(() => {
    if (fs.existsSync(tmpDir)) {
      fs.rmSync(tmpDir, { recursive: true, force: true });
    }
  });

  it('cleans up deleted pages and maintains manifest integrity across regenerations', async () => {
    const rawExample = fs.readFileSync(
      path.resolve(__dirname, '../../examples/veridian-peak-advisory.sitespec.yaml'),
      'utf8'
    );
    const spec = yaml.parse(rawExample);

    // 1. Initial generation
    const res1 = await generateAstroSite(spec, { outDir: tmpDir });
    expect(res1.success).toBe(true);
    expect(fs.existsSync(path.join(tmpDir, 'src/pages/about.astro'))).toBe(true);

    // 2. Modify spec: remove the about page and its navigation references
    const updatedSpec = {
      ...spec,
      pages: spec.pages.filter((p: any) => p.slug !== 'about'),
      navigation: spec.navigation.map((nav: any) => ({
        ...nav,
        items: nav.items
          .filter((i: any) => i.pageId !== 'page-about')
          .map((i: any) => ({
            ...i,
            children: i.children?.filter((c: any) => c.pageId !== 'page-about')
          }))
      }))
    };

    const res2 = await generateAstroSite(updatedSpec, { outDir: tmpDir });
    if (!res2.success) {
      console.error('res2 diagnostics:', res2.diagnostics);
    }
    expect(res2.success).toBe(true);
    expect(res2.filesRemoved).toContain('src/pages/about.astro');
    expect(fs.existsSync(path.join(tmpDir, 'src/pages/about.astro'))).toBe(false);
  });
});
