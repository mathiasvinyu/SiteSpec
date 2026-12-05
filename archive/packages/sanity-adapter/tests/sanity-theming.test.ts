import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import * as fs from 'node:fs';
import * as path from 'node:path';
import * as os from 'node:os';
import { SanityCMSAdapter } from '../src/adapter.js';

describe('Sanity Studio v3 Styling and Branding', () => {
  let tempDir: string;

  beforeEach(() => {
    tempDir = path.join(os.tmpdir(), `sitespec-sanity-test-${Date.now()}`);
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
      sanity: {
        projectId: 'vp-sanity-proj',
        dataset: 'production'
      }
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
          id: 'service',
          name: 'Service',
          fields: [{ id: 'title', type: 'shortText' }]
        }
      ]
    }
  };

  it('generates a branded Sanity Studio configuration with theme and custom logo', async () => {
    const adapter = new SanityCMSAdapter();
    const result = await adapter.generate(mockSpec, { outDir: tempDir });

    expect(result.filesEmitted).toContain('theme.ts');
    expect(result.filesEmitted).toContain('components/StudioLogo.tsx');
    expect(result.filesEmitted).toContain('sanity.config.ts');
    expect(result.filesEmitted).toContain('schemas/service.ts');

    const themeContent = fs.readFileSync(path.join(tempDir, 'theme.ts'), 'utf8');
    expect(themeContent).toContain("buildLegacyTheme");
    expect(themeContent).toContain("'--brand-primary': '#0f766e'");

    const logoContent = fs.readFileSync(path.join(tempDir, 'components/StudioLogo.tsx'), 'utf8');
    expect(logoContent).toContain("Veridian Peak");
    expect(logoContent).toContain("VP");

    const configContent = fs.readFileSync(path.join(tempDir, 'sanity.config.ts'), 'utf8');
    expect(configContent).toContain("theme: studioTheme");
    expect(configContent).toContain("logo: StudioLogo");
    expect(configContent).toContain("title: 'Veridian Peak'");
  });
});
