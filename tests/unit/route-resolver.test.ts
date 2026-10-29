import { describe, it, expect } from 'vitest';
import * as fs from 'node:fs';
import * as path from 'node:path';
import * as yaml from 'yaml';
import { resolveRoutes } from '../../packages/astro-generator/src/pipeline/03-resolve-routes.js';

describe('User Story 2: Hierarchical Route and Slug Resolution', () => {
  it('correctly maps static root, top-level static, and nested dynamic routes', () => {
    const rawExample = fs.readFileSync(
      path.resolve(__dirname, '../../examples/veridian-peak-advisory.sitespec.yaml'),
      'utf8'
    );
    const spec = yaml.parse(rawExample);

    const routes = resolveRoutes(spec);
    expect(routes.length).toBeGreaterThan(0);

    const homeRoute = routes.find(r => r.canonicalPath === '/');
    expect(homeRoute).toBeDefined();
    expect(homeRoute?.filePath).toBe('src/pages/index.astro');
    expect(homeRoute?.layoutFile).toBe('../layouts/DefaultLayout.astro');

    const aboutRoute = routes.find(r => r.slug === 'about');
    expect(aboutRoute).toBeDefined();
    expect(aboutRoute?.canonicalPath).toBe('/about');
    expect(aboutRoute?.filePath).toBe('src/pages/about.astro');
    expect(aboutRoute?.layoutFile).toBe('../layouts/DefaultLayout.astro');

    const dynamicRoute = routes.find(r => r.filePath.includes('[slug]'));
    expect(dynamicRoute).toBeDefined();
    expect(dynamicRoute?.layoutFile).toBe('../../layouts/DefaultLayout.astro');
  });
});

