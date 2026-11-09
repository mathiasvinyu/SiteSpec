import fs from "node:fs";
import path from "node:path";
import { initializeSiteSpec, ARCHETYPES } from "@sitespec/core";
import { generateAstroSite } from "@sitespec/astro-generator";
import { parseSiteSpec } from "@sitespec/core";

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

  if (!fs.existsSync(targetDir)) {
    fs.mkdirSync(targetDir, { recursive: true });
  }

  const businessName = options.businessName || options.projectName;
  const template = options.template || "professional-services";

  // 1. Initialize canonical specification
  const initResult = initializeSiteSpec({
    name: businessName,
    template,
    outDir: targetDir
  });

  // 2. Create project package.json
  const projectPackageJson = {
    name: options.projectName.toLowerCase().replace(/[^a-z0-9]+/g, "-"),
    version: "0.1.0",
    private: true,
    type: "module",
    scripts: {
      "dev": "astro dev",
      "build": "astro build",
      "preview": "astro preview",
      "sitespec:validate": "sitespec validate sitespec.yaml",
      "sitespec:generate": "sitespec generate sitespec.yaml --out . --clean"
    },
    dependencies: {
      "astro": "^4.0.0"
    }
  };

  fs.writeFileSync(
    path.join(targetDir, "package.json"),
    JSON.stringify(projectPackageJson, null, 2),
    "utf8"
  );

  // 3. Compile full Astro project directly into target directory if requested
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

## 🌟 The Philosophy
> **"The specification is the product; code is compiled output."**

In this repository, \`sitespec.yaml\` is the **single source of truth**. All pages, layouts, styles, and routes are compiled deterministically from this specification.

## 🚀 Getting Started

\`\`\`bash
# Install dependencies
npm install

# Run the local development server
npm run dev

# Build for production
npm run build

# Regenerate from sitespec.yaml anytime
npm run sitespec:generate
\`\`\`
`;

  fs.writeFileSync(path.join(targetDir, "README.md"), readmeContent, "utf8");

  return {
    targetDir,
    specPath: initResult.outPath,
    generatedFilesCount
  };
}

export { ARCHETYPES };

