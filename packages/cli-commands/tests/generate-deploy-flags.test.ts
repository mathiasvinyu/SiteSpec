import { describe, it, expect, vi } from 'vitest';
import { Command } from 'commander';
import {
  registerGenerateAdapterCommand,
  registerDeployAdapterCommand,
  createDefaultRegistry
} from '../src/index.js';
import type { SiteSpecV1 } from '@sitespec/core';

describe('CLI Generate & Deploy Adapter Commands', () => {
  const mockSpec = {
    specVersion: '1.0.0',
    site: {
      id: 'apex',
      title: 'Apex Global',
      pages: [{ id: 'home', slug: 'home', title: 'Home' }],
      entities: [{ id: 'article', slug: 'articles', title: 'Articles' }]
    }
  } as unknown as SiteSpecV1;

  it('runs generate-adapter with targeted adapters', async () => {
    const program = new Command();
    const registry = createDefaultRegistry();
    registerGenerateAdapterCommand(program, registry, async () => mockSpec);

    await program.parseAsync(['node', 'test', 'generate-adapter', '--target', 'nextjs', '--cms', 'payload']);
    expect(program).toBeDefined();
  });

  it('runs deploy-adapter with targeted provider', async () => {
    const program = new Command();
    const registry = createDefaultRegistry();
    registerDeployAdapterCommand(program, registry);

    const logSpy = vi.spyOn(console, 'log').mockImplementation(() => {});
    await program.parseAsync(['node', 'test', 'deploy-adapter', '--provider', 'vercel', '--env', 'production']);
    expect(logSpy).toHaveBeenCalled();
    const output = JSON.parse(logSpy.mock.calls[0][0]);
    expect(output.status).toBe('success');
    expect(output.provider).toBe('vercel');
    logSpy.mockRestore();
  });
});

