import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import * as fs from 'node:fs';
import * as path from 'node:path';
import * as os from 'node:os';
import { runDeployStage } from '../../src/stages/deploy-stage.js';
import { registerCloudflareAdapter } from '@sitespec/cloudflare-adapter';

describe('runDeployStage', () => {
  let tmpPkgDir: string;

  beforeEach(() => {
    registerCloudflareAdapter();
    tmpPkgDir = fs.mkdtempSync(path.join(os.tmpdir(), 'deploy-stage-test-'));
    fs.mkdirSync(path.join(tmpPkgDir, 'frontend'), { recursive: true });
    fs.writeFileSync(path.join(tmpPkgDir, 'frontend/index.html'), '<html></html>');
  });

  afterEach(() => {
    fs.rmSync(tmpPkgDir, { recursive: true, force: true });
  });

  it('deploys packaged bundle via cloudflare-pages provider in dry-run mode', async () => {
    const result = await runDeployStage(
      {
        packagePath: tmpPkgDir,
        providerId: 'cloudflare-pages',
        dryRun: true,
        manifest: {
          manifestVersion: '1.0.0',
          specProvenance: {
            siteId: 'test-site',
            siteTitle: 'Test',
            specVersion: '1.0.0',
            specHash: 'hash-abc',
            timestamp: new Date().toISOString(),
          },
          generatorVersions: {} as any,
          environment: 'production',
          buildOutputs: {} as any,
          checksums: {},
        },
        environment: {
          name: 'production',
          deploymentTarget: {
            provider: 'cloudflare-pages',
            projectId: 'demo-pipeline-site',
          },
          secrets: {
            CLOUDFLARE_API_TOKEN: 'cf-secret-token',
          },
        },
      },
      {}
    );

    expect(result.diagnostics?.some((d) => d.level === 'error')).toBe(false);
    expect(result.output.status).toBe('deployed');
    expect(result.output.url).toBe('https://demo-pipeline-site.pages.dev');
  });
});

