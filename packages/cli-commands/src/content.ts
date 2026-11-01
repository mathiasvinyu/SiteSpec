import { Command } from "commander";
import { WorkflowEngine } from "@sitespec/cli-orchestration";

export function registerContentCommand(program: Command): void {
  program
    .command("content")
    .description("Generate content-model.yaml from business and architecture blueprints")
    .option("-b, --business <path>", "Source business profile")
    .option("-a, --architecture <path>", "Source architecture blueprint")
    .option("-o, --out <path>", "Target output path for content-model.yaml")
    .option("--approve [name]", "Approve content model", "User")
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

      console.log(`Generating content model blueprint...`);
      const outputs = await engine.runContent({
        businessProfilePath: options.business,
        architectureBlueprintPath: options.architecture,
        outputPath: options.out
      });

      console.log(`✓ Content model created: ${outputs.join(", ")}`);
    });
}

