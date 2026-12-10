import fs from "node:fs";
import path from "node:path";
import { initializeSiteSpec, parseSiteSpec } from "@sitespec/core";
import { generateAstroSite } from "@sitespec/astro-generator";

export interface CreateSiteOptions {
  projectName: string;
  businessName?: string;
  template?: string;
  targetDir?: string;
  generateOutput?: boolean;
}

export async function createSiteSpecProject(options: CreateSiteOptions) {
  const targetDir = options.targetDir
    ? path.resolve(process.cwd(), options.targetDir)
    : path.resolve(process.cwd(), options.projectName);

  const businessName = options.businessName || options.projectName;

  // 1. Initialize clean blank canonical specification (rejects retired pre-made template names)
  const initResult = initializeSiteSpec({
    name: businessName,
    template: options.template,
    outDir: targetDir
  });

  // 2. Create project package.json
  const projectPackageJson = {
    name: options.projectName.toLowerCase().replace(/[^a-z0-9]+/g, "-"),
    version: "0.1.0",
    private: true,
    type: "module",
    scripts: {
      dev: "astro dev",
      build: "astro build",
      preview: "astro preview",
      "sitespec:validate": "sitespec validate sitespec.yaml --verify-hash",
      "sitespec:generate": "sitespec generate sitespec.yaml --out . --clean"
    },
    dependencies: {
      astro: "^4.0.0"
    }
  };

  fs.writeFileSync(
    path.join(targetDir, "package.json"),
    JSON.stringify(projectPackageJson, null, 2),
    "utf8"
  );

  // 3. Compile initial draft Astro project directly into target directory if requested
  let generatedFilesCount = 0;
  if (options.generateOutput !== false) {
    const rawYaml = fs.readFileSync(initResult.outPath, "utf8");
    const spec = parseSiteSpec(rawYaml) as any;

    const genResult = await generateAstroSite(spec, {
      outDir: targetDir,
      mode: "sync"
    });

    generatedFilesCount = genResult.filesWritten.length;
  }

  // 4. Create README.md
  const readmeContent = `# ${businessName}

Created with [SiteSpec](https://github.com/sitespec/sitespec) — The Specification-First Web Platform.

## The Workflow
> **"The specification is the product; code is compiled output."**

\`sitespec.yaml\` is your single source of truth. Work through **Brief → Research → Structure → Design → Build → Review & Approve → Publish** in SiteSpec Studio or your editor, then regenerate your site deterministically at any time.

## Getting Started

\`\`\`bash
# Install dependencies
npm install

# Run the local Astro preview
npm run dev

# Validate your specification
npm run sitespec:validate

# Regenerate from sitespec.yaml once approved
npm run sitespec:generate
\`\`\`
`;

  fs.writeFileSync(path.join(targetDir, "README.md"), readmeContent, "utf8");

  return {
    success: true,
    targetDir,
    specPath: initResult.outPath,
    generatedFilesCount
  };
}
