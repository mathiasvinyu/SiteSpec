import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));

export interface InitOptions {
  name: string;
  template?: string;
  outDir?: string;
}

export const ARCHETYPES: Record<string, { label: string; file: string }> = {
  "professional-services": {
    label: "Professional Services (Accounting & Advisory)",
    file: "professional-services.sitespec.yaml"
  },
  "local-business": {
    label: "Local Business & Healthcare (Medical & Veterinary)",
    file: "local-business.sitespec.yaml"
  },
  "saas": {
    label: "Digital & SaaS Platform (Cloud & Analytics)",
    file: "saas.sitespec.yaml"
  },
  "enterprise": {
    label: "Complex Enterprise (OmniCorp Logistics)",
    file: "enterprise.sitespec.yaml"
  },
  "contractor": {
    label: "Construction & Services (Apex Contractors)",
    file: "contractor.sitespec.yaml"
  }
};

function resolveTemplatePath(filename: string): string {
  // 1. Search relative to package install directory (__dirname)
  const candidatePaths = [
    path.resolve(__dirname, "../templates", filename),
    path.resolve(__dirname, "../../templates", filename),
    path.resolve(__dirname, "../../../packages/create-sitespec/templates", filename),
    path.resolve(__dirname, "../../examples", filename === "professional-services.sitespec.yaml" ? "veridian-peak-advisory.sitespec.yaml" : `validation-matrix/${filename}`),
    path.resolve(process.cwd(), "examples", filename === "professional-services.sitespec.yaml" ? "veridian-peak-advisory.sitespec.yaml" : `validation-matrix/${filename}`)
  ];

  for (const p of candidatePaths) {
    if (fs.existsSync(p)) return p;
  }

  throw new Error(`Archetype template "${filename}" could not be located in any of: \n${candidatePaths.join("\n")}`);
}

export function initializeSiteSpec(options: InitOptions): { outPath: string; content: string } {
  const templateKey = options.template || "professional-services";
  const archetype = ARCHETYPES[templateKey] || ARCHETYPES["professional-services"];
  const templatePath = resolveTemplatePath(archetype.file);

  let yaml = fs.readFileSync(templatePath, "utf8");


  // Customize site identity
  if (options.name) {
    const slug = options.name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");
    yaml = yaml.replace(/(site:\s*\n(?:\s+id:[^\n]+\n)?)(\s+name:\s*)[^\n]+/, `$1$2"${options.name}"`);
    yaml = yaml.replace(/(primaryDomain:\s*)[^\n]+/, `$1"https://www.${slug}.com"`);
  }

  const targetDir = options.outDir ? path.resolve(process.cwd(), options.outDir) : process.cwd();
  if (!fs.existsSync(targetDir)) {
    fs.mkdirSync(targetDir, { recursive: true });
  }

  const outPath = path.join(targetDir, "sitespec.yaml");
  fs.writeFileSync(outPath, yaml, "utf8");

  return { outPath, content: yaml };
}
