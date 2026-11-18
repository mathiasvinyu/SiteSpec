import { describe, it, expect } from 'vitest';
import { generateCMSImageTemplate } from '../src/interactive/templates/cms-image.js';
import { generateIconTemplate } from '../src/interactive/templates/icon.js';

describe('Feature 031: CMS Media & SVG Icon Pipeline', () => {
  it('generates CMSImage with Payload media resolution and lazy loading', () => {
    const template = generateCMSImageTemplate();
    expect(template).toContain('PAYLOAD_PUBLIC_SERVER_URL');
    expect(template).toContain('/media');
    expect(template).toContain('loading={priority ? \'eager\' : \'lazy\'}');
    expect(template).toContain('decoding="async"');
    expect(template).toContain('aspect-ratio');
  });

  it('generates Icon with vector lookup and inline SVG rendering', () => {
    const template = generateIconTemplate();
    expect(template).toContain('ICON_PATHS');
    expect(template).toContain('shield-check');
    expect(template).toContain('zap');
    expect(template).toContain('check');
    expect(template).toContain('cpu');
    expect(template).toContain('viewBox="0 0 24 24"');
  });
});
