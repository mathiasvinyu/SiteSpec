import fs from "node:fs";
import path from "node:path";
import { parseSiteSpec } from "../canonical/serializer.js";
import { resolveSpecFile } from "../canonical/spec-resolver.js";
import { generateAstroSite } from "@sitespec/astro-generator";
import { evaluateGenerationGate, formatGateRefusal } from "./generation-gate.js";

export interface GenerateCliOptions {
  specFile: string;
  outDir?: string;
  clean?: boolean;
  /** Build a preview from an unapproved spec. Skips the approval, hash and placeholder checks. */
  draft?: boolean;
  /** Refuse to generate while the validator still reports warnings. */
  strictWarnings?: boolean;
}

export async function runGenerateCommand(options: GenerateCliOptions) {
  const rawPath = path.resolve(process.cwd(), options.specFile);
  if (!fs.existsSync(rawPath)) {
    throw new Error(`Specification file not found at ${rawPath}`);
  }
  const specPath = resolveSpecFile(rawPath);
  const rawYaml = fs.readFileSync(specPath, "utf8");

  const gate = evaluateGenerationGate(rawYaml, { draft: options.draft, strictWarnings: options.strictWarnings });
  if (!gate.ok) {
    throw new Error(formatGateRefusal(gate));
  }
  for (const notice of gate.notices) {
    console.warn(`⚠ ${notice}`);
  }

  const spec = parseSiteSpec(rawYaml) as any;

  const outDir = options.outDir
    ? path.resolve(process.cwd(), options.outDir)
    : path.resolve(process.cwd(), "dist-site");

  console.log(`Compiling SiteSpec: ${spec.site?.name || "Website"} -> ${outDir}`);

  const result = await generateAstroSite(spec, {
    outDir,
    mode: options.clean ? "clean" : "sync"
  });


  return {
    success: result.success,
    draft: gate.draft,
    outDir,
    filesCount: result.filesWritten.length,
    filesWritten: result.filesWritten
  };
}
