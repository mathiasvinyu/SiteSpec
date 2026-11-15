import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import * as fs from 'node:fs';
import * as path from 'node:path';
import * as os from 'node:os';
import { PayloadCMSAdapter } from '../src/adapter.js';

describe('Payload CMS Live Preview Configuration', () => {
  let tempDir: string;

  beforeEach(() => {
    tempDir = path.join(os.tmpdir(), `sitespec-preview-test-${Date.now()}`);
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
      name: 'Apex Advisory'
    },
    contentModel: {
      contentTypes: [
        {
          id: 'service',
          name: 'Service',
          fields: [{ id: 'title', type: 'shortText' }]
        },
        {
          id: 'case-study',
          name: 'Case Study',
          fields: [{ id: 'title', type: 'shortText' }]
        }
      ]
    }
  };

  it('generates payload.config.ts with admin.livePreview and responsive breakpoints', async () => {
    const adapter = new PayloadCMSAdapter();
    await adapter.generate(mockSpec, { outDir: tempDir });

    const configContent = fs.readFileSync(path.join(tempDir, 'payload.config.ts'), 'utf8');
    expect(configContent).toContain('livePreview:');
    expect(configContent).toContain("collections: ['service', 'case-study']");
    expect(configContent).toContain("label: 'Mobile'");
    expect(configContent).toContain("label: 'Tablet'");
    expect(configContent).toContain("label: 'Desktop'");
    expect(configContent).toContain('width: 375');
    expect(configContent).toContain('width: 768');
    expect(configContent).toContain('width: 1280');
  });
});
