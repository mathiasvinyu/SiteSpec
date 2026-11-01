import path from "node:path";
import { Command } from "commander";
import { BuildPipelineOrchestrator } from "@sitespec/build-pipeline";

export function registerBuildCommand(program: Command): void {
  program
    .command("build")
    .description("Build and package generated target site")
    .option("-s, --spec <path>", "SiteSpec path (defaults to ./site.spec.yaml)")
    .option("-o, --output-dir <path>", "Distribution directory (defaults to ./dist)")
    .option("-e, --env <env>", "Build environment (development|staging|production)", "staging")
    .action(async (options, cmd) => {
      const specPath = options.spec ? path.resolve(process.cwd(), options.spec) : path.resolve(process.cwd(), "site.spec.yaml");
      const outputDir = options.outputDir ? path.resolve(process.cwd(), options.outputDir) : path.resolve(process.cwd(), "dist");

      console.log(`Executing production build pipeline with BuildPipelineOrchestrator...`);
      const orchestrator = new BuildPipelineOrchestrator();
      const result = await orchestrator.run({
        specPath,
        outputDir,
        environment: options.env as any
      });

      if (result.status !== "succeeded") {
        console.error(`✗ Build pipeline failed.`);
        process.exit(1);
      }

      console.log(`✓ Build successful. Package ready in ${outputDir}`);
    });
}
