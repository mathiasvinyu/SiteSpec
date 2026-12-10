#!/usr/bin/env node
import readline from "node:readline";
import { createSiteSpecProject } from "./index.js";

function askQuestion(query: string, defaultValue: string = ""): Promise<string> {
  const rl = readline.createInterface({
    input: process.stdin,
    output: process.stdout
  });

  return new Promise((resolve) => {
    const promptText = defaultValue ? `${query} (${defaultValue}): ` : `${query}: `;
    rl.question(promptText, (answer) => {
      rl.close();
      resolve(answer.trim() || defaultValue);
    });
  });
}

async function main() {
  console.log("\n🚀 Welcome to SiteSpec! Let's create your new project.\n");

  const args = process.argv.slice(2);
  let projectName = args[0];

  if (!projectName) {
    projectName = await askQuestion("Project directory name", "my-sitespec-site");
  }

  const templateIdx = args.indexOf("--template");
  const archetypeIdx = args.indexOf("--archetype");
  const isYes = args.includes("-y") || args.includes("--yes");

  let template: string | undefined = undefined;
  if (templateIdx !== -1 && args[templateIdx + 1]) {
    template = args[templateIdx + 1];
  } else if (archetypeIdx !== -1 && args[archetypeIdx + 1]) {
    template = args[archetypeIdx + 1];
  }

  let businessName = projectName;
  if (!isYes && process.stdin.isTTY) {
    businessName = await askQuestion("Project or business name", projectName);
  }

  console.log(`\n⏳ Scaffolding "${businessName}" into ./${projectName} (blank research-first starter)...`);

  try {
    const result = await createSiteSpecProject({
      projectName,
      businessName,
      template
    });

    console.log(`\n✓ Project created at ${result.targetDir}`);
    console.log(`✓ Generated ${result.generatedFilesCount} initial Astro files from the blank starter specification.`);
    console.log("\nNext steps:");
    console.log(`  cd ${projectName}`);
    console.log("  npm install");
    console.log("  npm run dev\n");
  } catch (err: any) {
    console.error(`\n❌ Error creating project: ${err.message}\n`);
    process.exit(1);
  }
}

main();
