import { describe, it, expect } from 'vitest';
import { NextJsFrontendAdapter } from '../src/adapter.js';
import type { SiteSpecV1 } from '@sitespec/core';

describe('Next.js End-to-End Generation & Build', () => {
  it('generates build-ready files and passes build verification', async () => {
    const adapter = new NextJsFrontendAdapter();
    const mockSpec = {
      specVersion: '1.0.0',
      site: {
        id: 'tech-corp',
        slug: 'tech-corp',
        title: 'TechCorp Solutions',
        pages: [
          { id: 'home', slug: 'home', title: 'Home' },
          { id: 'pricing', slug: 'pricing', title: 'Pricing' }
        ],
        designSystem: {
          tokens: {
            colors: { brand: '#123456' }
          }
        }
      }
    } as unknown as SiteSpecV1;

    const result = await adapter.generate(mockSpec, { outDir: './output/next' });
    expect(result.buildReady).toBe(true);
    expect(result.routesGenerated).toContain('/');
    expect(result.routesGenerated).toContain('/pricing');
    expect(result.filesEmitted).toContain('package.json');
    expect(result.filesEmitted).toContain('app/page.tsx');

    const buildResult = await adapter.build!('./output/next');
    expect(buildResult.success).toBe(true);
  });
});

