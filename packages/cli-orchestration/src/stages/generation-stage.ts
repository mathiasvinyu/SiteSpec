import fs from "node:fs";
import path from "node:path";
import { ExecutionContext } from "../workflow/execution-context.js";
import { ArtefactRegistry } from "../workspace/artefact-registry.js";
import { generateAstroSite } from "@sitespec/astro-generator";
import { compileWordPressAdapter } from "@sitespec/wordpress-adapter";

export interface GenerationStageOptions {
  specPath?: string;
  target?: "astro" | "wordpress";
  outDir?: string;
  clean?: boolean;
}

export class GenerationStage {
  static readonly name = "generation";

  static async execute(context: ExecutionContext, options: GenerationStageOptions = {}): Promise<string[]> {
    const specPath = options.specPath
      ? path.resolve(context.workspace.rootDir, options.specPath)
      : context.getArtifactPaths().siteSpec;

    const target = options.target || context.options.target || context.workspace.config.pipeline.defaultTarget || "astro";

    if (!fs.existsSync(specPath)) {
      throw new Error(`Cannot generate code. Specification file missing: ${specPath}`);
    }

    const spec = ArtefactRegistry.loadYaml<any>(specPath);
    const resolvedOutDir = options.outDir
      ? path.resolve(context.workspace.rootDir, options.outDir)
      : target === "wordpress"
      ? context.getArtifactPaths().generatedWordPress
      : context.getArtifactPaths().generatedAstro;

    if (target === "wordpress") {
      const bundle = compileWordPressAdapter(spec);
      if (options.clean && fs.existsSync(resolvedOutDir)) {
        fs.rmSync(resolvedOutDir, { recursive: true, force: true });
      }
      fs.mkdirSync(resolvedOutDir, { recursive: true });
      for (const file of bundle.files) {
        const dest = path.join(resolvedOutDir, file.relativePath);
        fs.mkdirSync(path.dirname(dest), { recursive: true });
        fs.writeFileSync(dest, file.content, "utf8");
      }
      return [resolvedOutDir];
    }

    // Default: Astro
    const result = await generateAstroSite(spec, {
      outDir: resolvedOutDir,
      mode: options.clean ? "clean" : "sync"
    });

    if (!result.success) {
      const diagMsgs = result.diagnostics.map((d: any) => `  [${d.level}] ${d.message}`).join("\n");
      throw new Error(`Astro generation failed:\n${diagMsgs}`);
    }

    return [resolvedOutDir];
  }
}

