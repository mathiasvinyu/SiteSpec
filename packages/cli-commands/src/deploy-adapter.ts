import { Command } from 'commander';
import type { AdapterRegistry } from '@sitespec/adapter-registry';

export function registerDeployAdapterCommand(
  program: Command,
  registry: AdapterRegistry
) {
  program
    .command('deploy-adapter')
    .description('Deploy generated artifacts using a registered deployment adapter')
    .requiredOption('--provider <provider>', 'Deployment provider (cloudflare, vercel, netlify)')
    .option('--package <path>', 'Path to packaged artifacts', './dist')
    .option('--env <env>', 'Environment name (development, staging, production)', 'production')
    .action(async (opts) => {
      const adapter = registry.getDeployment(opts.provider);
      if (!adapter) {
        console.error(`Deployment adapter '${opts.provider}' not found.`);
        process.exitCode = 1;
        return;
      }

      const result = await adapter.deploy({
        packagePath: opts.package,
        environment: {
          name: opts.env as any
        }
      });

      console.log(JSON.stringify(result, null, 2));
    });
}

