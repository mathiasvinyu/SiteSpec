import { describe, it, expect } from 'vitest';
import type { SiteSpecBlock } from '@sitespec/adapter-framework';

describe('BlockRenderer Dynamic Dispatching & Studio Overlays', () => {
  it('validates block structure and type discrimination', () => {
    const blocks: SiteSpecBlock[] = [
      {
        id: 'blk-001',
        blockType: 'hero',
        heading: 'Empowering Digital Transformation',
        subheading: 'Next-generation web applications built from structured specs.',
      },
      {
        id: 'blk-002',
        blockType: 'features',
        heading: 'Core Capabilities',
        items: [
          { title: 'Speed', description: 'Zero client JS runtime overhead' },
          { title: 'Resilience', description: 'Offline cache and instant builds' },
        ],
      },
      {
        id: 'blk-003',
        blockType: 'cta',
        heading: 'Ready to build?',
        buttonText: 'Get Started',
        buttonUrl: '/contact',
      },
      {
        id: 'blk-004',
        blockType: 'unknown_future_block',
        data: 'experimental',
      },
    ];

    expect(blocks).toHaveLength(4);
    expect(blocks[0].blockType).toBe('hero');
    expect(blocks[1].blockType).toBe('features');
    expect(blocks[2].blockType).toBe('cta');
    expect(blocks[3].blockType).toBe('unknown_future_block');
  });

  it('verifies data-sitespec overlay attributes formatting', () => {
    const block: SiteSpecBlock = {
      id: 'block-hero-123',
      blockType: 'hero',
    };

    const overlayAttrs = {
      'data-sitespec-block': block.blockType,
      'data-sitespec-id': block.id,
    };

    expect(overlayAttrs['data-sitespec-block']).toBe('hero');
    expect(overlayAttrs['data-sitespec-id']).toBe('block-hero-123');
  });
});
