import { describe, it, expect } from 'vitest';
import { generatePreviewEndpoint, generateExitPreviewEndpoint } from '../src/generators/preview-api.js';

describe('Astro Preview API Endpoints', () => {
  it('generates secure preview validation endpoint with cookie setter', () => {
    const code = generatePreviewEndpoint();
    expect(code).toContain('APIRoute');
    expect(code).toContain('__sitespec_preview');
    expect(code).toContain('PREVIEW_SECRET');
    expect(code).toContain('redirect(targetPath)');
  });

  it('generates exit-preview endpoint that deletes preview cookie', () => {
    const code = generateExitPreviewEndpoint();
    expect(code).toContain('cookies.delete');
    expect(code).toContain('__sitespec_preview');
    expect(code).toContain("redirect('/')");
  });
});
