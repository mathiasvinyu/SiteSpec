import path from "node:path";
import fs from "node:fs";
import { ExecutionContext } from "../workflow/execution-context.js";
import { GeneratorService } from "@sitespec/sitespec-generator";
import { formatSiteSpec } from "@sitespec/core";

export interface SynthesisStageOptions {
  inputDir?: string;
  outputPath?: string;
}

export class SynthesisStage {
  static readonly name = "synthesis";

  static async execute(context: ExecutionContext, options: SynthesisStageOptions = {}): Promise<string[]> {
    const inputDir = options.inputDir
      ? path.resolve(context.workspace.rootDir, options.inputDir)
      : context.workspace.rootDir;

    const outputPath = options.outputPath
      ? path.resolve(context.workspace.rootDir, options.outputPath)
      : context.getArtifactPaths().siteSpec;

    // Use GeneratorService to aggregate directory blueprints
    const generator = new GeneratorService();
    const result = await generator.generateFromDirectory(inputDir);

    if (!result.success || !result.siteSpec) {
      const errMsgs = result.diagnostics.map((d: any) => `[${d.level}] ${d.message}`).join("\n");
      throw new Error(`SiteSpec synthesis failed:\n${errMsgs}`);
    }

    const spec = structuredClone(result.siteSpec);
    if (context.options.approve) {
      spec.metadata.status = "approved";
      spec.metadata.approval = {
        approvedBy: context.options.approve,
        approvedAt: new Date().toISOString()
      };
    }

    // Persist as canonical site.spec.yaml using core canonical formatter (no alias, strictly unique)
    const formattedYaml = formatSiteSpec(spec, "yaml");
    fs.mkdirSync(path.dirname(outputPath), { recursive: true });
    fs.writeFileSync(outputPath, formattedYaml, "utf8");

    return [outputPath];
  }
}
