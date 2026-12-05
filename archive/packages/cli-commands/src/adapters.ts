import { Command } from 'commander';
import { AdapterRegistry } from '@sitespec/adapter-registry';
import { AstroFrontendAdapter } from '@sitespec/astro-generator';
import { NextJsFrontendAdapter } from '@sitespec/nextjs-adapter';
import { WordPressCMSAdapter } from '@sitespec/wordpress-adapter';
import { SanityCMSAdapter } from '@sitespec/sanity-adapter';
import { PayloadCMSAdapter } from '@sitespec/payload-adapter';
import { CloudflareDeploymentAdapter } from '@sitespec/cloudflare-adapter';
import { VercelDeploymentAdapter } from '@sitespec/vercel-adapter';
import { NetlifyDeploymentAdapter } from '@sitespec/netlify-adapter';

export function createDefaultRegistry(): AdapterRegistry {
  const registry = new AdapterRegistry();
  registry.register(new AstroFrontendAdapter());
  registry.register(new NextJsFrontendAdapter());
  registry.register(new WordPressCMSAdapter());
  registry.register(new SanityCMSAdapter());
  registry.register(new PayloadCMSAdapter());
  registry.register(new CloudflareDeploymentAdapter());
  registry.register(new VercelDeploymentAdapter());
  registry.register(new NetlifyDeploymentAdapter());
  return registry;
}

export function registerAdaptersCommand(program: Command, registry: AdapterRegistry = createDefaultRegistry()) {
  const adaptersCmd = program
    .command('adapters')
    .description('Discover, inspect, and manage SiteSpec implementation adapters');

  adaptersCmd
    .command('list')
    .description('List all available adapters')
    .option('--category <category>', 'Filter by category (frontend, cms, deployment)')
    .action((opts) => {
      const list = registry.list(opts);
      console.log(JSON.stringify(list.map((a) => ({
        id: a.id,
        name: a.name,
        category: a.category,
        version: a.version
      })), null, 2));
    });

  adaptersCmd
    .command('inspect <id>')
    .description('Inspect adapter metadata and capabilities')
    .action((id) => {
      const adapter = registry.get(id);
      if (!adapter) {
        console.error(`Adapter '${id}' not found.`);
        return;
      }
      console.log(JSON.stringify({
        id: adapter.id,
        name: adapter.name,
        category: adapter.category,
        version: adapter.version,
        capabilities: adapter.capabilities
      }, null, 2));
    });
}

