import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import * as fs from 'node:fs';
import * as path from 'node:path';
import * as os from 'node:os';
import { PayloadCMSAdapter } from '../src/adapter.js';

describe('Payload CMS Globals Generation', () => {
  let tempDir: string;

  beforeEach(() => {
    tempDir = path.join(os.tmpdir(), `sitespec-globals-test-${Date.now()}`);
  });

  afterEach(() => {
    if (fs.existsSync(tempDir)) {
      fs.rmSync(tempDir, { recursive: true, force: true });
    }
  });

  const mockSpec: any = {
    specVersion: '1.0.0',
    site: {
      id: 'apex-advisory',
      name: 'Apex Advisory',
      contact: {
        email: 'hello@apexadvisory.com',
        phone: '+44 20 7946 0912'
      }
    },
    contentModel: { contentTypes: [] }
  };

  it('generates SiteSettings and Navigation globals and registers them in payload.config.ts', async () => {
    const adapter = new PayloadCMSAdapter();
    const result = await adapter.generate(mockSpec, { outDir: tempDir });

    expect(result.filesEmitted).toContain('src/globals/SiteSettings.ts');
    expect(result.filesEmitted).toContain('src/globals/Navigation.ts');

    const settingsContent = fs.readFileSync(path.join(tempDir, 'src/globals/SiteSettings.ts'), 'utf8');
    expect(settingsContent).toContain("slug: 'site-settings'");
    expect(settingsContent).toContain("hello@apexadvisory.com");

    const navContent = fs.readFileSync(path.join(tempDir, 'src/globals/Navigation.ts'), 'utf8');
    expect(navContent).toContain("slug: 'navigation'");
    expect(navContent).toContain("headerMenu");

    const configContent = fs.readFileSync(path.join(tempDir, 'payload.config.ts'), 'utf8');
    expect(configContent).toContain("import { SiteSettingsGlobal } from './src/globals/SiteSettings';");
    expect(configContent).toContain("import { NavigationGlobal } from './src/globals/Navigation';");
    expect(configContent).toContain("globals: [SiteSettingsGlobal, NavigationGlobal]");
  });
});
