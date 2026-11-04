import { describe, it, expect } from 'vitest';
import { NetlifyDeploymentAdapter } from '../src/adapter.js';

describe('Netlify Packaging and Deployment', () => {
  it('packages project and runs deployment lifecycle', async () => {
    const adapter = new NetlifyDeploymentAdapter();
    const pkg = await adapter.package({ projectPath: './app', outDir: './dist' });
    expect(pkg.packagePath).toBe('./dist');

    const result = await adapter.deploy({
      packagePath: './dist',
      environment: {
        name: 'staging',
        publicUrl: 'https://staging.netlify.app'
      }
    });

    expect(result.status).toBe('success');
    expect(result.provider).toBe('netlify');
    expect(result.url).toBe('https://staging.netlify.app');
  });
});

