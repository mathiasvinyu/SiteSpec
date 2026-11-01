import { Command } from "commander";
import { WorkflowEngine } from "@sitespec/cli-orchestration";

export function registerArchitectureCommand(program: Command): void {
  program
    .command("architecture")
    .description("Generate architecture-blueprint.yaml from business profile")
    .option("-i, --input <path>", "Source business profile (defaults to ./business-profile.yaml)")
    .option("-o, --out <path>", "Target output path for architecture-blueprint.yaml")
    .option("--approve [name]", "Approve architecture blueprint", "User")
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

      console.log(`Generating information architecture blueprint...`);
      const outputs = await engine.runArchitecture({
        inputProfilePath: options.input,
        outputPath: options.out
      });

      console.log(`✓ Architecture blueprint created: ${outputs.join(", ")}`);
    });
}

