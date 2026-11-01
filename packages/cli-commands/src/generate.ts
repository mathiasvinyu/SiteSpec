import { Command } from "commander";
import { WorkflowEngine } from "@sitespec/cli-orchestration";

export function registerGenerateCommand(program: Command): void {
  program
    .command("generate")
    .description("Generate target implementation code from canonical site.spec.yaml")
    .option("-s, --spec <path>", "Path to canonical specification")
    .option("-t, --target <target>", "Compilation target (astro|wordpress)", "astro")
    .option("-o, --out-dir <path>", "Target output directory")
    .option("--clean", "Clean target directory before emission", false)
    .action(async (options, cmd) => {
      const globalOpts = cmd.optsWithGlobals();
      const engine = new WorkflowEngine({
        cwd: globalOpts.cwd,
        configPath: globalOpts.config,
        verbose: globalOpts.verbose,
        quiet: globalOpts.quiet,
        json: globalOpts.json,
        target: options.target as any
      });

      console.log(`Generating code for target '${options.target}'...`);
      const outputs = await engine.runGeneration({
        specPath: options.spec,
        target: options.target as any,
        outDir: options.outDir,
        clean: options.clean
      });

      console.log(`✓ Target generated at: ${outputs.join(", ")}`);
    });
}

