import fs from "node:fs";
import path from "node:path";
import { parseSiteSpec } from "../canonical/serializer.js";
import { generateAstroSite } from "@sitespec/astro-generator";

export interface GenerateCliOptions {
  specFile: string;
  outDir?: string;
  clean?: boolean;
}

export async function runGenerateCommand(options: GenerateCliOptions) {
  const specPath = path.resolve(process.cwd(), options.specFile);
  if (!fs.existsSync(specPath)) {
    throw new Error(`Specification file not found at ${specPath}`);
  }

  const rawYaml = fs.readFileSync(specPath, "utf8");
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
    outDir,
    filesCount: result.filesWritten.length,
    filesWritten: result.filesWritten
  };
}
