import { describe, it, expect } from 'vitest';
import { VercelDeploymentAdapter } from '../src/adapter.js';

describe('Vercel Packaging and Deployment', () => {
  it('packages project and runs deployment lifecycle', async () => {
    const adapter = new VercelDeploymentAdapter();
    const pkg = await adapter.package({ projectPath: './app', outDir: './dist' });
    expect(pkg.packagePath).toBe('./dist');

    const result = await adapter.deploy({
      packagePath: './dist',
      environment: {
        name: 'production',
        publicUrl: 'https://my-app.vercel.app'
      }
    });

    expect(result.status).toBe('success');
    expect(result.provider).toBe('vercel');
    expect(result.url).toBe('https://my-app.vercel.app');
  });
});

