import { Command } from "commander";
import { WorkflowEngine } from "@sitespec/cli-orchestration";

export function registerDiscoverCommand(program: Command): void {
  program
    .command("discover")
    .description("Generate business-profile.yaml from business description")
    .requiredOption("-i, --input <path>", "Input business description file (e.g. business.md)")
    .option("-o, --out <path>", "Target output path for business-profile.yaml")
    .option("--approve [name]", "Approve extracted profile", "User")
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

      console.log(`Extracting business profile from ${options.input}...`);
      const outputs = await engine.runDiscovery({
        inputFile: options.input,
        outputPath: options.out
      });

      console.log(`✓ Business profile created: ${outputs.join(", ")}`);
    });
}

