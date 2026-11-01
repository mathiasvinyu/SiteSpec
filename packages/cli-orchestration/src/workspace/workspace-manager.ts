import path from "node:path";
import fs from "node:fs";
import { ProjectConfig, loadProjectConfig } from "../config/config-loader.js";

export interface ResolvedArtifactPaths {
  businessProfile: string;
  architectureBlueprint: string;
  contentModel: string;
  designSystem: string;
  siteSpec: string;
  generatedAstro: string;
  generatedWordPress: string;
  distDir: string;
}

export class WorkspaceManager {
  readonly rootDir: string;
  readonly config: ProjectConfig;

  constructor(rootDir: string = process.cwd(), customConfigPath?: string) {
    this.rootDir = path.resolve(rootDir);
    this.config = loadProjectConfig(this.rootDir, customConfigPath);
  }

  getArtifactPaths(): ResolvedArtifactPaths {
    return {
      businessProfile: path.resolve(this.rootDir, this.config.artefacts.businessProfile),
      architectureBlueprint: path.resolve(this.rootDir, this.config.artefacts.architectureBlueprint),
      contentModel: path.resolve(this.rootDir, this.config.artefacts.contentModel),
      designSystem: path.resolve(this.rootDir, this.config.artefacts.designSystem),
      siteSpec: path.resolve(this.rootDir, this.config.artefacts.siteSpec),
      generatedAstro: path.resolve(
        this.rootDir,
        this.config.pipeline.targets.astro?.outDir || "./generated/astro"
      ),
      generatedWordPress: path.resolve(
        this.rootDir,
        this.config.pipeline.targets.wordpress?.outDir || "./generated/wordpress"
      ),
      distDir: path.resolve(this.rootDir, this.config.pipeline.deployment.distDir)
    };
  }

  ensureDirectories(): void {
    const paths = this.getArtifactPaths();
    fs.mkdirSync(path.dirname(paths.businessProfile), { recursive: true });
    fs.mkdirSync(paths.generatedAstro, { recursive: true });
    fs.mkdirSync(paths.generatedWordPress, { recursive: true });
    fs.mkdirSync(paths.distDir, { recursive: true });
  }

  hasArtifact(key: keyof Pick<ResolvedArtifactPaths, "businessProfile" | "architectureBlueprint" | "contentModel" | "designSystem" | "siteSpec">): boolean {
    const paths = this.getArtifactPaths();
    return fs.existsSync(paths[key]);
  }
}

