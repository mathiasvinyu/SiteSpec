import fs from "node:fs";
import path from "node:path";
import yaml from "yaml";
import { z } from "zod";

export const ProjectConfigSchema = z.object({
  version: z.string().default("1.0.0"),
  name: z.string().default("sitespec-project"),
  pipeline: z
    .object({
      defaultTarget: z.enum(["astro", "wordpress"]).default("astro"),
      targets: z
        .object({
          astro: z.object({ outDir: z.string().default("./generated/astro") }).optional(),
          wordpress: z.object({ outDir: z.string().default("./generated/wordpress") }).optional()
        })
        .default({}),
      deployment: z
        .object({
          provider: z.string().default("cloudflare"),
          distDir: z.string().default("./dist")
        })
        .default({})
    })
    .default({}),
  artefacts: z
    .object({
      businessProfile: z.string().default("./business-profile.yaml"),
      architectureBlueprint: z.string().default("./architecture-blueprint.yaml"),
      contentModel: z.string().default("./content-model.yaml"),
      designSystem: z.string().default("./design-system.yaml"),
      siteSpec: z.string().default("./site.spec.yaml")
    })
    .default({})
});

export type ProjectConfig = z.infer<typeof ProjectConfigSchema>;

export function loadProjectConfig(projectRoot: string, customConfigPath?: string): ProjectConfig {
  const configPath = customConfigPath
    ? path.resolve(projectRoot, customConfigPath)
    : path.resolve(projectRoot, "sitespec.config.yaml");

  if (!fs.existsSync(configPath)) {
    // Return parsed defaults
    return ProjectConfigSchema.parse({});
  }

  const raw = fs.readFileSync(configPath, "utf8");
  const parsedYaml = yaml.parse(raw);
  return ProjectConfigSchema.parse(parsedYaml);
}

export function saveProjectConfig(projectRoot: string, config: ProjectConfig): void {
  const configPath = path.resolve(projectRoot, "sitespec.config.yaml");
  fs.writeFileSync(configPath, yaml.stringify(config), "utf8");
}

