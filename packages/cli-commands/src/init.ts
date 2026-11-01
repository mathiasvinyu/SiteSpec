import fs from "node:fs";
import path from "node:path";
import { Command } from "commander";
import { saveProjectConfig, ProjectConfigSchema } from "@sitespec/cli-orchestration";

export function registerInitCommand(program: Command): void {
  program
    .command("init <project-name>")
    .description("Initialize a new SiteSpec project directory")
    .option("-t, --target <target>", "Default generator target (astro|wordpress)", "astro")
    .action(async (projectName: string, options) => {
      const targetDir = path.resolve(process.cwd(), projectName);
      if (fs.existsSync(targetDir)) {
        console.error(`Error: Directory already exists at ${targetDir}`);
        process.exit(1);
      }

      fs.mkdirSync(targetDir, { recursive: true });
      fs.mkdirSync(path.join(targetDir, "generated"), { recursive: true });
      fs.mkdirSync(path.join(targetDir, "dist"), { recursive: true });

      const config = ProjectConfigSchema.parse({
        name: projectName,
        pipeline: {
          defaultTarget: options.target as any
        }
      });

      saveProjectConfig(targetDir, config);

      console.log(`✓ Initialized SiteSpec project in ${targetDir}`);
      console.log(`  Created sitespec.config.yaml`);
      console.log(`\nNext steps:`);
      console.log(`  cd ${projectName}`);
      console.log(`  sitespec discover --input business.md`);
      console.log(`  # or run the entire pipeline:`);
      console.log(`  sitespec run --input business.md`);
    });
}

