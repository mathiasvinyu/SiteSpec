#!/usr/bin/env node
import { Command } from 'commander';
import { GeneratorService } from '../services/generator.service.js';
import { ApprovalService } from '../services/approval.service.js';

const program = new Command();

program
  .name('sitespec-gen')
  .description('SiteSpec Generator v1 — Ingest blueprints and synthesize canonical SiteSpec')
  .version('1.0.0');

program
  .command('generate')
  .description('Synthesize SiteSpec from a blueprint directory')
  .requiredOption('-i, --input-dir <dir>', 'Directory containing planning blueprints')
  .requiredOption('-o, --out-dir <dir>', 'Directory to write synthesized artifacts')
  .action(async (options) => {
    try {
      const generator = new GeneratorService();
      console.log(`Ingesting blueprints from ${options.inputDir}...`);
      const result = await generator.generateFromDirectory(options.inputDir);
      await generator.writeArtifacts(options.outDir, result);

      if (result.success) {
        console.log(`✓ Candidate SiteSpec generated in ${options.outDir}`);
        console.log(`  Content Hash: ${result.contentHash}`);
      } else {
        console.error(`✗ Synthesis generated ${result.diagnostics.length} diagnostic issues.`);
        process.exitCode = 1;
      }
    } catch (err: any) {
      console.error(`Error: ${err.message}`);
      process.exitCode = 1;
    }
  });

program
  .command('approve')
  .description('Approve a candidate SiteSpec and lock it with a hash')
  .argument('<specPath>', 'Path to sitespec.json')
  .requiredOption('-a, --approver <name>', 'Name/identity of the approver')
  .action(async (specPath, options) => {
    try {
      const approval = new ApprovalService();
      const res = await approval.approveSpecification(specPath, options.approver);
      console.log(`✓ Specification approved successfully!`);
      console.log(`  Locked Content Hash: ${res.contentHash}`);
    } catch (err: any) {
      console.error(`Error: ${err.message}`);
      process.exitCode = 1;
    }
  });

export function runCli(argv = process.argv) {
  program.parse(argv);
}

if (import.meta.url === `file://${process.argv[1]}`) {
  runCli();
}
