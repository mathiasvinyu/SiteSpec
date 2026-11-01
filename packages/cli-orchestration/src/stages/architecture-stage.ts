import path from "node:path";
import { ExecutionContext } from "../workflow/execution-context.js";
import { ArtefactRegistry } from "../workspace/artefact-registry.js";
import { InformationArchitectureEngine } from "@sitespec/information-architecture";

export interface ArchitectureStageOptions {
  inputProfilePath?: string;
  outputPath?: string;
}

export class ArchitectureStage {
  static readonly name = "architecture";

  static async execute(context: ExecutionContext, options: ArchitectureStageOptions = {}): Promise<string[]> {
    const profilePath = options.inputProfilePath
      ? path.resolve(context.workspace.rootDir, options.inputProfilePath)
      : context.getArtifactPaths().businessProfile;

    const outputPath = options.outputPath
      ? path.resolve(context.workspace.rootDir, options.outputPath)
      : context.getArtifactPaths().architectureBlueprint;

    const businessProfile = ArtefactRegistry.loadYaml<any>(profilePath);

    const engine = new InformationArchitectureEngine();
    const blueprint = await engine.generateBlueprint(businessProfile);

    ArtefactRegistry.saveYaml(outputPath, blueprint, {
      approved: Boolean(context.options.approve),
      approver: context.options.approve
    });

    return [outputPath];
  }
}
