import path from "node:path";
import { Command } from "commander";
import {
  renderBusinessReview,
  renderArchitectureReview,
  renderContentReview,
  renderDesignReview,
  renderSpecReview
} from "@sitespec/cli-review";

export function registerReviewCommand(program: Command): void {
  program
    .command("review <artefact>")
    .description("Review an artefact (business, architecture, content, design, spec)")
    .option("-f, --file <path>", "Custom file path")
    .action(async (artefact: string, options) => {
      const cwd = process.cwd();
      let outputText = "";

      switch (artefact.toLowerCase()) {
        case "business":
        case "business-profile": {
          const file = options.file || path.resolve(cwd, "business-profile.yaml");
          outputText = renderBusinessReview(file);
          break;
        }
        case "architecture":
        case "architecture-blueprint": {
          const file = options.file || path.resolve(cwd, "architecture-blueprint.yaml");
          outputText = renderArchitectureReview(file);
          break;
        }
        case "content":
        case "content-model": {
          const file = options.file || path.resolve(cwd, "content-model.yaml");
          outputText = renderContentReview(file);
          break;
        }
        case "design":
        case "design-system": {
          const file = options.file || path.resolve(cwd, "design-system.yaml");
          outputText = renderDesignReview(file);
          break;
        }
        case "spec":
        case "sitespec": {
          const file = options.file || path.resolve(cwd, "site.spec.yaml");
          outputText = renderSpecReview(file);
          break;
        }
        default:
          console.error(`Unknown artefact type: ${artefact}. Valid: business, architecture, content, design, spec`);
          process.exit(1);
      }

      console.log(outputText);
    });
}

