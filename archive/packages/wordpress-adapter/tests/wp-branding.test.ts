import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import * as fs from 'node:fs';
import * as path from 'node:path';
import * as os from 'node:os';
import { WordPressCMSAdapter } from '../src/adapter.js';

describe('WordPress Admin Styling and Branding', () => {
  let tempDir: string;

  beforeEach(() => {
    tempDir = path.join(os.tmpdir(), `sitespec-wp-test-${Date.now()}`);
  });

  afterEach(() => {
    if (fs.existsSync(tempDir)) {
      fs.rmSync(tempDir, { recursive: true, force: true });
    }
  });

  const mockSpec: any = {
    specVersion: '1.0.0',
    site: {
      name: 'Veridian Peak',
      primaryDomain: 'https://veridianpeak.com'
    },
    designSystem: {
      colors: {
        semantic: {
          light: {
            actionPrimary: '#0f766e'
          }
        }
      }
    },
    contentModel: {
      contentTypes: [
        {
          id: 'case-study',
          name: 'Case Study',
          fields: [{ id: 'title', type: 'shortText' }]
        }
      ]
    }
  };

  it('generates an admin-theme.php plugin with custom login and admin branding', async () => {
    const adapter = new WordPressCMSAdapter();
    const result = await adapter.generate(mockSpec, { outDir: tempDir });

    expect(result.filesEmitted).toContain('admin-theme.php');
    expect(result.filesEmitted).toContain('cpts/sitespec_case_study.php');

    const themeContent = fs.readFileSync(path.join(tempDir, 'admin-theme.php'), 'utf8');
    expect(themeContent).toContain("Plugin Name: SiteSpec WordPress Branding & Theme");
    expect(themeContent).toContain("login_enqueue_scripts");
    expect(themeContent).toContain("#0f766e");
    expect(themeContent).toContain("Veridian Peak");
    expect(themeContent).toContain("#wpadminbar");
  });
});
