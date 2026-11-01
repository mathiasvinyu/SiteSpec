import { Command } from "commander";
import { WorkflowEngine } from "@sitespec/cli-orchestration";

export function registerValidateCommand(program: Command): void {
  program
    .command("validate [path]")
    .description("Validate canonical site.spec.yaml or blueprint against schema and rules")
    .option("--verify-hash", "Verify content hash integrity", false)
    .option("--strict-warnings", "Treat warnings as fatal errors", false)
    .action(async (specPath: string | undefined, options, cmd) => {
      const globalOpts = cmd.optsWithGlobals();
      const engine = new WorkflowEngine({
        cwd: globalOpts.cwd,
        configPath: globalOpts.config,
        verbose: globalOpts.verbose,
        quiet: globalOpts.quiet,
        json: globalOpts.json
      });

      console.log(`Validating specification...`);
      const outputs = await engine.runValidation({
        specPath,
        verifyHash: options.verifyHash,
        strictWarnings: options.strictWarnings
      });

      console.log(`✓ Validation PASS: ${outputs.join(", ")}`);
    });
}

