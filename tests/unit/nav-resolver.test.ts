import { describe, it, expect } from 'vitest';
import * as fs from 'node:fs';
import * as path from 'node:path';
import * as yaml from 'yaml';
import { resolveRoutes } from '../../packages/astro-generator/src/pipeline/03-resolve-routes.js';
import { resolveNavigation } from '../../packages/astro-generator/src/pipeline/04-resolve-nav.js';

describe('User Story 3: Navigation Resolution', () => {
  it('resolves primary header and footer navigation links accurately to canonical paths', () => {
    const rawExample = fs.readFileSync(
      path.resolve(__dirname, '../../examples/veridian-peak-advisory.sitespec.yaml'),
      'utf8'
    );
    const spec = yaml.parse(rawExample);
    const routes = resolveRoutes(spec);
    const nav = resolveNavigation(spec, routes);

    expect(nav.primaryHeader.length).toBeGreaterThan(0);
    const servicesLink = nav.primaryHeader.find(i => i.label === 'Services');
    expect(servicesLink).toBeDefined();
    expect(servicesLink?.url).toBe('/services');

    const aboutLink = nav.primaryHeader.find(i => i.label === 'About & Team');
    expect(aboutLink).toBeDefined();
    expect(aboutLink?.url).toBe('/about');

    expect(nav.footer.columns.length).toBeGreaterThan(0);
  });
});
