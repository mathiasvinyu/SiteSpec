import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { parse as parseYaml } from 'yaml';
import { compileWordPressAdapter, compileWordPressModel, renderWordPressPlugin } from '../src/index.js';

describe('User Story 5: Deterministic Compilation and End-to-End Orchestration', () => {
  const goldenFixturePath = resolve(__dirname, 'fixtures/golden-sitespec.yaml');
  const rawYaml = readFileSync(goldenFixturePath, 'utf-8');
  const goldenSpec = parseYaml(rawYaml);

  it('compiles golden SiteSpec into intermediate model and plugin artifact bundle', () => {
    const bundle = compileWordPressAdapter(goldenSpec, {
      pluginSlug: 'veridian-content-model',
      pluginName: 'Veridian Peak Advisory CMS'
    });

    expect(bundle.files).toHaveLength(7);
    expect(bundle.files.map(f => f.relativePath)).toEqual([
      'plugin.php',
      'manifest.json',
      'inc/post-types.php',
      'inc/taxonomies.php',
      'inc/navigation.php',
      'inc/settings.php',
      'inc/meta.php'
    ]);

    const manifestFile = bundle.files.find(f => f.relativePath === 'manifest.json');
    expect(manifestFile).toBeDefined();
    const parsedManifest = JSON.parse(manifestFile!.content);
    expect(parsedManifest.postTypes).toBeDefined();
    expect(parsedManifest.settings).toBeDefined();
  });

  it('guarantees 100% byte-for-byte reproducibility across runs when timestamp is frozen', () => {
    const model1 = compileWordPressModel(goldenSpec);
    const model2 = compileWordPressModel(goldenSpec);

    // Freeze timestamp for deterministic test
    model1.provenance.generatedAt = '2026-10-29T12:00:00.000Z';
    model2.provenance.generatedAt = '2026-10-29T12:00:00.000Z';

    const bundle1 = renderWordPressPlugin(model1);
    const bundle2 = renderWordPressPlugin(model2);

    expect(bundle1.files.length).toBe(bundle2.files.length);
    for (let i = 0; i < bundle1.files.length; i++) {
      expect(bundle1.files[i].relativePath).toBe(bundle2.files[i].relativePath);
      expect(bundle1.files[i].content).toBe(bundle2.files[i].content);
    }
  });
});

