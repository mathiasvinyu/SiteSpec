import { Command } from 'commander';
import { AcceleratorRegistry } from '@sitespec/accelerator-registry';
import { BUILTIN_ACCELERATORS } from '@sitespec/industry-models';

export function registerListCommands(cmd: Command): void {
  cmd
    .command('list')
    .description('List available planning accelerators')
    .option('-i, --industry <industry>', 'Filter by industry')
    .option('-s, --scope <scope>', 'Filter by scope (core, organization, private, public)')
    .action(async (options) => {
      const registry = new AcceleratorRegistry();
      for (const acc of BUILTIN_ACCELERATORS) {
        await registry.register(acc);
      }

      let accelerators = await registry.list(options.scope as any);
      if (options.industry) {
        accelerators = accelerators.filter(a =>
          a.industry?.some(i => i.toLowerCase().includes(options.industry.toLowerCase()))
        );
      }

      console.log(`\nAvailable Accelerators (${accelerators.length}):\n`);
      for (const a of accelerators) {
        console.log(`  • ${a.id} (v${a.version}) [${a.scope}]`);
        console.log(`    ${a.name} — ${a.description}`);
        console.log(`    Industry: ${(a.industry || []).join(', ')}`);
        console.log();
      }
    });

  cmd
    .command('inspect <id>')
    .description('Inspect detailed guidance for an accelerator')
    .action(async (id) => {
      const registry = new AcceleratorRegistry();
      for (const acc of BUILTIN_ACCELERATORS) {
        await registry.register(acc);
      }

      try {
        const acc = await registry.resolve(id);
        console.log(`\nAccelerator: ${acc.name} (${acc.id} v${acc.version})`);
        console.log(`Description: ${acc.description}`);
        console.log(`\nPages (${acc.architecture.pages.length}):`);
        for (const p of acc.architecture.pages) {
          console.log(`  - ${p.title} (${p.slug}) [${p.sections.length} sections]`);
        }
        console.log(`\nContent Models (${acc.content.entities.length}):`);
        for (const e of acc.content.entities) {
          console.log(`  - ${e.name} (${e.fields.length} fields)`);
        }
        console.log(`\nDesign System:`);
        console.log(`  Primary: ${acc.design.palette.primary}`);
        console.log(`  Typography: ${acc.design.typography.headingFamily} / ${acc.design.typography.bodyFamily}`);
        console.log();
      } catch (err: any) {
        console.error(`Error: ${err.message}`);
      }
    });
}

