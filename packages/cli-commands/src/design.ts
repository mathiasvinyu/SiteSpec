import { Command } from "commander";
import { WorkflowEngine } from "@sitespec/cli-orchestration";

export function registerDesignCommand(program: Command): void {
  program
    .command("design")
    .description("Generate design-system.yaml from business, architecture, and content blueprints")
    .option("-b, --business <path>", "Source business profile")
    .option("-a, --architecture <path>", "Source architecture blueprint")
    .option("-c, --content <path>", "Source content model")
    .option("-o, --out <path>", "Target output path for design-system.yaml")
    .option("--approve [name]", "Approve design system", "User")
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

      console.log(`Generating design system blueprint...`);
      const outputs = await engine.runDesign({
        businessProfilePath: options.business,
        architectureBlueprintPath: options.architecture,
        contentModelPath: options.content,
        outputPath: options.out
      });

      console.log(`✓ Design system created: ${outputs.join(", ")}`);
    });
}

