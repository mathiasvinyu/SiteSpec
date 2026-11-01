import { Command } from "commander";
import { WorkflowEngine } from "@sitespec/cli-orchestration";

export function registerSynthesizeCommand(program: Command): void {
  program
    .command("synthesize")
    .description("Synthesize canonical site.spec.yaml from all blueprint artefacts")
    .option("-d, --dir <path>", "Input directory containing blueprints")
    .option("-o, --out <path>", "Target output path for site.spec.yaml")
    .option("--approve [name]", "Approve synthesized SiteSpec", "User")
    .action(async (options, cmd) => {
      const globalOpts = cmd.optsWithGlobals();
      const engine = new WorkflowEngine({
        cwd: globalOpts.cwd,
        configPath: globalOpts.config,
        verbose: globalOpts.verbose,
        quiet: globalOpts.quiet,
        json: globalOpts.json,
        approve: options.approve
      });

      console.log(`Synthesizing canonical SiteSpec...`);
      const outputs = await engine.runSynthesize({
        inputDir: options.dir,
        outputPath: options.out
      });

      console.log(`✓ Canonical SiteSpec synthesized: ${outputs.join(", ")}`);
    });
}

