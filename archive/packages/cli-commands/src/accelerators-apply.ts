import { Command } from 'commander';
import { AcceleratorRegistry } from '@sitespec/accelerator-registry';
import { AcceleratorApplicationEngine } from '@sitespec/accelerator-engine';
import { BUILTIN_ACCELERATORS } from '@sitespec/industry-models';
import fs from 'node:fs/promises';
import path from 'node:path';

export function registerApplyCommand(cmd: Command): void {
  cmd
    .command('apply <id>')
    .description('Apply an accelerator to initialize or enhance a project specification')
    .requiredOption('-p, --project-id <projectId>', 'Project ID')
    .option('-c, --company <companyName>', 'Company name')
    .option('-o, --out-file <path>', 'Output blueprint path', './sitespec-blueprint.json')
    .action(async (id, options) => {
      const registry = new AcceleratorRegistry();
      for (const acc of BUILTIN_ACCELERATORS) {
        await registry.register(acc);
      }

      try {
        const accelerator = await registry.resolve(id);
        const engine = new AcceleratorApplicationEngine();
        const result = await engine.apply([accelerator], options.projectId, {
          companyName: options.company
        });

        const outTarget = path.resolve(options.outFile);
        await fs.mkdir(path.dirname(outTarget), { recursive: true });
        await fs.writeFile(outTarget, JSON.stringify(result, null, 2), 'utf-8');

        console.log(`\nSuccessfully applied accelerator '${id}' to project '${options.projectId}'!`);
        console.log(`Blueprint written to: ${outTarget}`);
        console.log(`Generated Architecture Pages: ${result.generatedBlueprint.architecture.pages.length}`);
        console.log(`Generated Content Models: ${result.generatedBlueprint.content.entities.length}`);
        console.log(`Total Impacts: ${result.impacts.length}\n`);
      } catch (err: any) {
        console.error(`Error applying accelerator: ${err.message}`);
      }
    });
}

