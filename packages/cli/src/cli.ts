import { Command } from "commander";
import {
  registerInitCommand,
  registerDiscoverCommand,
  registerArchitectureCommand,
  registerContentCommand,
  registerDesignCommand,
  registerSynthesizeCommand,
  registerValidateCommand,
  registerGenerateCommand,
  registerBuildCommand,
  registerDeployCommand,
  registerReviewCommand,
  registerRunCommand
} from "@sitespec/cli-commands";
import { logger } from "./utils/logger.js";

export function createCli(): Command {
  const program = new Command();

  program
    .name("sitespec")
    .description("SiteSpec CLI — Reference implementation of the specification-first platform workflow")
    .version("1.0.0")
    .option("--cwd <path>", "Set working directory")
    .option("--config <path>", "Custom sitespec.config.yaml path")
    .option("--verbose", "Enable debug logging", false)
    .option("--quiet", "Suppress non-essential messages", false)
    .option("--json", "Emit machine-readable JSON", false)
    .hook("preAction", (thisCommand) => {
      const opts = thisCommand.opts();
      logger.setOptions({
        verbose: opts.verbose,
        quiet: opts.quiet,
        json: opts.json
      });
    });

  // Register all thin command wrappers
  registerInitCommand(program);
  registerDiscoverCommand(program);
  registerArchitectureCommand(program);
  registerContentCommand(program);
  registerDesignCommand(program);
  registerSynthesizeCommand(program);
  registerValidateCommand(program);
  registerGenerateCommand(program);
  registerBuildCommand(program);
  registerDeployCommand(program);
  registerReviewCommand(program);
  registerRunCommand(program);

  return program;
}

