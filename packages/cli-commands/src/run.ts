import { Command } from "commander";
import { WorkflowEngine } from "@sitespec/cli-orchestration";
import { runPipeline } from "@sitespec/cli-orchestration/dist/orchestrator/run-pipeline.js";

export function registerRunCommand(program: Command): void {
  program
    .command("run")
    .description("Execute end-to-end pipeline: Discovery -> Architecture -> Content -> Design -> SiteSpec -> Validation -> Generation")
    .requiredOption("-i, --input <path>", "Input business description file (e.g. business.md)")
    .option("-t, --target <target>", "Generation target (astro|wordpress)", "astro")
    .option("--build", "Also execute production build pipeline after generation", false)
    .option("--clean", "Clean output directory before generation", false)
    .option("--from <stage>", "Resume pipeline from specific stage")
    .option("--approve [name]", "Auto-approve generated artefacts", "User")
    .action(async (options, cmd) => {
      const globalOpts = cmd.optsWithGlobals();
      const engine = new WorkflowEngine({
        cwd: globalOpts.cwd,
        configPath: globalOpts.config,
        verbose: globalOpts.verbose,
        quiet: globalOpts.quiet,
        json: globalOpts.json,
        approve: options.approve,
        target: options.target as any,
        from: options.from,
        clean: options.clean
      });

      console.log(`🚀 Starting SiteSpec End-to-End Pipeline...`);
      console.log(`   Input description: ${options.input}`);
      console.log(`   Target framework:  ${options.target}`);

      const result = await runPipeline(engine, {
        input: options.input,
        target: options.target as any,
        build: options.build,
        clean: options.clean,
        from: options.from,
        approve: options.approve
      });

      console.log(`\n🎉 SiteSpec Pipeline Completed in ${result.durationMs}ms!`);
      console.log(`   Stages executed: ${result.stagesCompleted.join(" ➔ ")}`);
      console.log(`   Artefacts generated:`);
      for (const art of result.artifactsProduced) {
        console.log(`     • ${art}`);
      }
    });
}

