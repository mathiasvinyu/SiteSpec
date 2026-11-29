import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import YAML from "yaml";
import { computeContentHash } from "../canonical/hash.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));

export interface InitOptions {
  name: string;
  template?: string;
  outDir?: string;
}

export const DEFAULT_TEMPLATE = "research-first";

/** Templates that are complete sample sites for another (fictional) business, not blank starters. */
export const SAMPLE_TEMPLATES = ["professional-services", "local-business", "saas", "enterprise", "contractor"];

export const ARCHETYPES: Record<string, { label: string; file: string }> = {
  "research-first": {
    label: "Research-first blank starter (recommended): audiences, goals, research and traceability scaffolded, all copy TODO",
    file: "research-first.sitespec.yaml"
  },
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
    path.resolve(__dirname, "../../../packages/create-sitespec/templates", filename)
  ];

  for (const p of candidatePaths) {
    if (fs.existsSync(p)) return p;
  }

  throw new Error(`Archetype template "${filename}" could not be located in any of: \n${candidatePaths.join("\n")}`);
}

export function initializeSiteSpec(options: InitOptions): { outPath: string; content: string } {
  const templateKey = options.template || DEFAULT_TEMPLATE;
  const archetype = ARCHETYPES[templateKey] || ARCHETYPES[DEFAULT_TEMPLATE];
  const templatePath = resolveTemplatePath(archetype.file);

  let yaml = fs.readFileSync(templatePath, "utf8");


  const isStarter = !SAMPLE_TEMPLATES.includes(templateKey);

  // Customize site identity
  if (options.name) {
    const slug = options.name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");
    if (isStarter) {
      // Blank starter: replace every identity placeholder, then stamp timestamps and the content hash
      // so the first `validate` run is clean and the only remaining work is the TODO content.
      yaml = yaml.split("TODO: Site Name").join(options.name);
      yaml = yaml.split("TODO: Brand Name").join(options.name);
      yaml = yaml.split("todo-site-web").join(`${slug}-web`);
      yaml = yaml.split("https://www.todo-site.example.com").join(`https://www.${slug}.example.com`);
      yaml = yaml.split("sitespec-research-first-starter").join(`sitespec-${slug}`);
    } else {
      // Sample templates only get a name and domain swap; the rest of the copy still belongs to the sample business.
      yaml = yaml.replace(/(site:\s*\n(?:\s+id:[^\n]+\n)?)(\s+name:\s*)[^\n]+/, `$1$2"${options.name}"`);
      yaml = yaml.replace(/(primaryDomain:\s*)[^\n]+/, `$1"https://www.${slug}.com"`);
    }
  }

  if (isStarter) {
    const now = new Date().toISOString().replace(/\.\d{3}Z$/, "Z");
    yaml = yaml.replace(/(createdAt:\s*)\S+/, `$1${now}`).replace(/(updatedAt:\s*)\S+/, `$1${now}`);
    yaml = yaml.replace(/(date:\s*)'?2026-01-01'?/g, `$1${now.slice(0, 10)}`);
  }

  // Every new project starts as a draft. A sample template's approval belongs to the fictional business it
  // describes, and renaming the site invalidates it, so drop the sign-off and re-stamp the hash.
  yaml = yaml.replace(/(metadata:[\s\S]*?\n\s+status:\s*)\S+/, "$1draft");
  yaml = yaml.replace(/\n  approval:\n    approvedBy:[^\n]*\n    approvedAt:[^\n]*(?=\n)/, "");
  yaml = yaml.replace(/(contentHash:\s*)\S+/, `$1${computeContentHash(YAML.parse(yaml))}`);

  const targetDir = options.outDir ? path.resolve(process.cwd(), options.outDir) : process.cwd();
  if (!fs.existsSync(targetDir)) {
    fs.mkdirSync(targetDir, { recursive: true });
  }

  const outPath = path.join(targetDir, "sitespec.yaml");
  fs.writeFileSync(outPath, yaml, "utf8");

  return { outPath, content: yaml };
}
