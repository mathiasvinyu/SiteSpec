import { describe, it, expect } from 'vitest';
import { generateCmsClient } from '../src/generators/cms-client.js';

describe('CMS Client Generator', () => {
  it('generates a resilient Astro CMS client with collection and global fetchers', () => {
    const code = generateCmsClient();
    expect(code).toContain('getCmsCollection');
    expect(code).toContain('getCmsGlobal');
    expect(code).toContain('DEFAULT_TIMEOUT_MS');
    expect(code).toContain('fallbackData');
    expect(code).toContain('import.meta.env.CMS_URL');
  });
});
