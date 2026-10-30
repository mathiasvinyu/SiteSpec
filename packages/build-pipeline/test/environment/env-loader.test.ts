import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import * as fs from 'node:fs';
import * as path from 'node:path';
import * as os from 'node:os';
import { loadEnvironmentConfig } from '../../src/environment/env-loader.js';

describe('loadEnvironmentConfig', () => {
  let tmpDir: string;
  const originalEnv = { ...process.env };

  beforeEach(() => {
    tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'sitespec-env-test-'));
  });

  afterEach(() => {
    fs.rmSync(tmpDir, { recursive: true, force: true });
    process.env = { ...originalEnv };
  });

  it('loads valid environment configuration with defaults and overrides', () => {
    process.env.CLOUDFLARE_PROJECT_NAME = 'my-cf-project';
    process.env.CLOUDFLARE_API_TOKEN = 'secret-token-123';

    const config = loadEnvironmentConfig({
      environment: 'staging',
      cwd: tmpDir,
    });

    expect(config.name).toBe('staging');
    expect(config.deploymentTarget.projectId).toBe('my-cf-project');
    expect(config.secrets?.CLOUDFLARE_API_TOKEN).toBe('secret-token-123');
  });

  it('loads configuration from json file', () => {
    const filePath = path.join(tmpDir, 'sitespec.env.production.json');
    fs.writeFileSync(
      filePath,
      JSON.stringify({
        name: 'production',
        publicUrl: 'https://example.com',
        deploymentTarget: {
          provider: 'cloudflare-pages',
          projectId: 'file-project',
        },
      }),
      'utf-8'
    );

    const config = loadEnvironmentConfig({
      environment: 'production',
      cwd: tmpDir,
    });

    expect(config.name).toBe('production');
    expect(config.publicUrl).toBe('https://example.com');
    expect(config.deploymentTarget.projectId).toBe('file-project');
  });
});
