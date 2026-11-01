import fs from "node:fs";
import path from "node:path";
import { ExecutionContext } from "../workflow/execution-context.js";
import { validateSiteSpec } from "@sitespec/core";

export interface ValidationStageOptions {
  specPath?: string;
  verifyHash?: boolean;
  strictWarnings?: boolean;
}

export class ValidationStage {
  static readonly name = "validation";

  static async execute(context: ExecutionContext, options: ValidationStageOptions = {}): Promise<string[]> {
    const targetPath = options.specPath
      ? path.resolve(context.workspace.rootDir, options.specPath)
      : context.getArtifactPaths().siteSpec;

    if (!fs.existsSync(targetPath)) {
      throw new Error(`Specification file not found for validation: ${targetPath}`);
    }

    const rawContent = fs.readFileSync(targetPath, "utf8");
    const result = validateSiteSpec(rawContent, {
      verifyContentHash: options.verifyHash ?? false
    });

    if (!result.valid) {
      const msgs = result.errors.map((e: any) => `  [${e.code}] ${e.path}: ${e.message}`).join("\n");
      throw new Error(`SiteSpec validation failed:\n${msgs}`);
    }

    if (options.strictWarnings && result.warnings.length > 0) {
      const warnMsgs = result.warnings.map((w: any) => `  [${w.code}] ${w.path}: ${w.message}`).join("\n");
      throw new Error(`SiteSpec validation failed strict warnings:\n${warnMsgs}`);
    }

    return [targetPath];
  }
}

