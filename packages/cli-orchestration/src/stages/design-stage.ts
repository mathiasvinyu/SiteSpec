import path from "node:path";
import { ExecutionContext } from "../workflow/execution-context.js";
import { ArtefactRegistry } from "../workspace/artefact-registry.js";
import { DesignSystemEngine } from "@sitespec/design-system";

export interface DesignStageOptions {
  businessProfilePath?: string;
  architectureBlueprintPath?: string;
  contentModelPath?: string;
  outputPath?: string;
}

export class DesignStage {
  static readonly name = "design";

  static async execute(context: ExecutionContext, options: DesignStageOptions = {}): Promise<string[]> {
    const profilePath = options.businessProfilePath
      ? path.resolve(context.workspace.rootDir, options.businessProfilePath)
      : context.getArtifactPaths().businessProfile;

    const archPath = options.architectureBlueprintPath
      ? path.resolve(context.workspace.rootDir, options.architectureBlueprintPath)
      : context.getArtifactPaths().architectureBlueprint;

    const contentPath = options.contentModelPath
      ? path.resolve(context.workspace.rootDir, options.contentModelPath)
      : context.getArtifactPaths().contentModel;

    const outputPath = options.outputPath
      ? path.resolve(context.workspace.rootDir, options.outputPath)
      : context.getArtifactPaths().designSystem;

    const businessProfile = ArtefactRegistry.loadYaml<any>(profilePath);
    const architectureBlueprint = ArtefactRegistry.loadYaml<any>(archPath);
    const contentModel = ArtefactRegistry.loadYaml<any>(contentPath);

    const engine = new DesignSystemEngine();
    const designSystem = await engine.generate({
      businessProfile,
      architectureBlueprint,
      contentModelBlueprint: contentModel
    });

    ArtefactRegistry.saveYaml(outputPath, designSystem, {
      approved: Boolean(context.options.approve),
      approver: context.options.approve
    });

    return [outputPath];
  }
}
