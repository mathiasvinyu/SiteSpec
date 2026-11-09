import fs from "node:fs";
import path from "node:path";

export interface InitOptions {
  name: string;
  template?: string;
  outDir?: string;
}

export const ARCHETYPES: Record<string, { label: string; file: string }> = {
  "professional-services": {
    label: "Professional Services (Accounting & Advisory)",
    file: "examples/veridian-peak-advisory.sitespec.yaml"
  },
  "local-business": {
    label: "Local Business & Healthcare (Medical & Veterinary)",
    file: "examples/validation-matrix/vet-paws-care.sitespec.yaml"
  },

  "saas": {
    label: "Digital & SaaS Platform (Cloud & Analytics)",
    file: "examples/validation-matrix/saas-cloudpulse.sitespec.yaml"
  },
  "enterprise": {
    label: "Complex Enterprise (OmniCorp Logistics)",
    file: "examples/validation-matrix/enterprise-omnicorp.sitespec.yaml"
  },
  "contractor": {
    label: "Construction & Services (Apex Contractors)",
    file: "examples/validation-matrix/build-apex-contractors.sitespec.yaml"
  }
};

export function initializeSiteSpec(options: InitOptions): { outPath: string; content: string } {
  const templateKey = options.template || "professional-services";
  const archetype = ARCHETYPES[templateKey] || ARCHETYPES["professional-services"];
  const templatePath = path.resolve(process.cwd(), archetype.file);

  if (!fs.existsSync(templatePath)) {
    throw new Error(`Archetype template file not found at ${templatePath}`);
  }

  let yaml = fs.readFileSync(templatePath, "utf8");

  // Customize site identity
  if (options.name) {
    const slug = options.name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");
    yaml = yaml.replace(/name:\s*["'][^"']+["']/, `name: "${options.name}"`);
    yaml = yaml.replace(/domain:\s*["'][^"']+["']/, `domain: "${slug}.com"`);
  }

  const targetDir = options.outDir ? path.resolve(process.cwd(), options.outDir) : process.cwd();
  if (!fs.existsSync(targetDir)) {
    fs.mkdirSync(targetDir, { recursive: true });
  }

  const outPath = path.join(targetDir, "sitespec.yaml");
  fs.writeFileSync(outPath, yaml, "utf8");

  return { outPath, content: yaml };
}
