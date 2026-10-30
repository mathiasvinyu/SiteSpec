import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import * as fs from 'node:fs';
import * as path from 'node:path';
import * as os from 'node:os';
import { CloudflarePagesAdapter } from '../src/cloudflare-adapter.js';

describe('CloudflarePagesAdapter', () => {
  let adapter: CloudflarePagesAdapter;
  let tmpPkgDir: string;

  beforeEach(() => {
    adapter = new CloudflarePagesAdapter();
    tmpPkgDir = fs.mkdtempSync(path.join(os.tmpdir(), 'cf-adapter-test-'));
    fs.mkdirSync(path.join(tmpPkgDir, 'frontend'), { recursive: true });
    fs.writeFileSync(path.join(tmpPkgDir, 'frontend/index.html'), '<html></html>');
  });

  afterEach(() => {
    fs.rmSync(tmpPkgDir, { recursive: true, force: true });
  });

  it('validates configuration correctly', async () => {
    const invalidRes = await adapter.validateConfig({
      name: 'staging',
      deploymentTarget: { provider: 'cloudflare-pages', projectId: '' },
      secrets: {},
    });
    expect(invalidRes.valid).toBe(false);
    expect(invalidRes.errors.length).toBeGreaterThan(0);

    const validRes = await adapter.validateConfig({
      name: 'staging',
      deploymentTarget: { provider: 'cloudflare-pages', projectId: 'my-project' },
      secrets: { CLOUDFLARE_API_TOKEN: 'token-abc' },
    });
    expect(validRes.valid).toBe(true);
  });

  it('executes dry-run deployment successfully', async () => {
    const result = await adapter.deploy({
      packagePath: tmpPkgDir,
      dryRun: true,
      environment: {
        name: 'staging',
        deploymentTarget: { provider: 'cloudflare-pages', projectId: 'my-project' },
        secrets: { CLOUDFLARE_API_TOKEN: 'token-abc' },
      },
      manifest: {
        manifestVersion: '1.0.0',
        specProvenance: {
          siteId: 'test-site',
          siteTitle: 'Test',
          specVersion: '1.0.0',
          specHash: 'hash',
          timestamp: new Date().toISOString(),
        },
        generatorVersions: {} as any,
        environment: 'staging',
        buildOutputs: {} as any,
        checksums: {},
      },
    });

    expect(result.status).toBe('deployed');
    expect(result.url).toBe('https://my-project.pages.dev');
    expect(result.providerMetadata?.dryRun).toBe(true);
  });
});

