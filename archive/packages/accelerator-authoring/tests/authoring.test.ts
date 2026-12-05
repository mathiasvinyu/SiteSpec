import { describe, it, expect } from 'vitest';
import { SiteSpecAcceleratorExtractor } from '../src/extractor.js';
import { AcceleratorPackager } from '../src/packager.js';
import { validateAccelerator } from '@sitespec/accelerator-validation';
import path from 'node:path';
import fs from 'node:fs/promises';

describe('Accelerator Authoring & Extraction (US4)', () => {
  it('extracts a valid custom accelerator from a SiteSpec blueprint representation', async () => {
    const extractor = new SiteSpecAcceleratorExtractor();

    const sampleSiteSpec = {
      meta: {
        name: '3rd Edge Corporate Portal',
        description: 'Bespoke corporate architecture for enterprise clients'
      },
      pages: [
        { id: 'p1', name: 'Home', slug: '/', sections: [{ id: 's1', name: 'Hero', type: 'hero' }] },
        { id: 'p2', name: 'Capabilities', slug: '/capabilities', sections: [{ id: 's2', name: 'List', type: 'cards' }] }
      ],
      content: {
        types: [
          {
            id: 'solution',
            name: 'Solution',
            fields: [{ name: 'title', label: 'Solution Title', type: 'string', required: true }]
          }
        ]
      },
      design: {
        tokens: {
          color: { brand: { primary: '#6366F1', secondary: '#1E1B4B' } },
          typography: { fonts: { heading: 'Outfit', body: 'Inter' } }
        }
      }
    };

    const accelerator = extractor.extract(sampleSiteSpec, {
      id: 'org:3rd-edge-corporate',
      name: '3rd Edge Corporate Accelerator',
      scope: 'organization',
      industry: ['enterprise', 'b2b'],
      author: '3rd Edge Design Studio'
    });

    expect(accelerator.id).toBe('org:3rd-edge-corporate');
    expect(accelerator.scope).toBe('organization');
    expect(accelerator.architecture.pages.length).toBe(2);
    expect(accelerator.content.entities.length).toBe(1);

    // Validate with accelerator-validation
    const val = validateAccelerator(accelerator);
    expect(val.valid).toBe(true);

    // Test packager round-trip
    const packager = new AcceleratorPackager();
    const tempPath = path.resolve('tmp/test-author-pack.json');
    await packager.packageAndSave(accelerator, tempPath);

    const reloaded = await packager.loadPackage(tempPath);
    expect(reloaded.id).toBe(accelerator.id);

    await fs.unlink(tempPath).catch(() => {});
  });
});

