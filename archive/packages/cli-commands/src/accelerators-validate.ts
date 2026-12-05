import { Command } from 'commander';
import { AcceleratorPackager } from '@sitespec/accelerator-authoring';
import path from 'node:path';

export function registerValidateCommand(cmd: Command): void {
  cmd
    .command('validate <packagePath>')
    .description('Validate an accelerator package file against the Accelerator Meta-Schema')
    .action(async (packagePath) => {
      const packager = new AcceleratorPackager();
      try {
        const fullPath = path.resolve(packagePath);
        const accelerator = await packager.loadPackage(fullPath);
        console.log(`\n✓ Accelerator '${accelerator.name}' (${accelerator.id} v${accelerator.version}) is VALID!\n`);
      } catch (err: any) {
        console.error(`\n✗ Validation failed: ${err.message}\n`);
      }
    });
}

