import { Command } from 'commander';
import type { AdapterRegistry } from '@sitespec/adapter-registry';
import { CompatibilityEngine } from '@sitespec/adapter-validation';
import type { SiteSpecV1 } from '@sitespec/core';

export function registerGenerateAdapterCommand(
  program: Command,
  registry: AdapterRegistry,
  specLoader: () => Promise<SiteSpecV1>
) {
  program
    .command('generate-adapter')
    .description('Generate frontend or CMS code using the standardized adapter platform')
    .option('--target <target>', 'Frontend adapter target (e.g. astro, nextjs)', 'astro')
    .option('--cms <cms>', 'CMS adapter target (e.g. wordpress, sanity, payload)')
    .option('--out <dir>', 'Output directory', './dist')
    .action(async (opts) => {
      const spec = await specLoader();
      const engine = new CompatibilityEngine(registry);
      const report = await engine.inspect(spec, {
        frontendId: opts.target,
        cmsId: opts.cms
      });

      if (!report.isCompatible) {
        console.error('Generation blocked due to incompatibility:', report.errors);
        process.exitCode = 1;
        return;
      }

      if (opts.target) {
        const fe = registry.getFrontend(opts.target);
        if (fe) {
          await fe.generate(spec, { outDir: `${opts.out}/frontend` });
        }
      }

      if (opts.cms) {
        const cmsAdapter = registry.getCMS(opts.cms);
        if (cmsAdapter) {
          await cmsAdapter.generate(spec, { outDir: `${opts.out}/cms` });
        }
      }
    });
}

