#!/usr/bin/env node
import path from "node:path";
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
  console.log("\n🚀 Welcome to SiteSpec! Let's create your website.\n");

  const args = process.argv.slice(2);
  let projectName = args[0];

  if (!projectName) {
    projectName = await askQuestion("Project directory name", "my-sitespec-site");
  }

    // Support non-interactive CLI flags: create-sitespec <name> [--template <type>] [--yes|-y]
    const templateIdx = args.indexOf("--template");
    const isYes = args.includes("-y") || args.includes("--yes");

    let businessName = projectName;
    let template = "professional-services";

    if (templateIdx !== -1 && args[templateIdx + 1]) {
      template = args[templateIdx + 1];
    }

    if (!isYes && process.stdin.isTTY) {
      businessName = await askQuestion("Business or Organization name", projectName);

      console.log("\nSelect an industry archetype:");
      console.log("  1) Professional Services (Accounting, Legal, Advisory) [Default]");
      console.log("  2) Local Business & Healthcare (Clinics, Dental, Veterinary)");
      console.log("  3) Digital & SaaS (Cloud platforms, Analytics)");
      console.log("  4) Complex Enterprise (Logistics, Corporate)");
      console.log("  5) Contractor & Services (Construction, Home Services)");

      const templateChoice = await askQuestion("Choose archetype (1-5)", "1");

      const templateMap: Record<string, string> = {
        "1": "professional-services",
        "2": "local-business",
        "3": "saas",
        "4": "enterprise",
        "5": "contractor"
      };

      template = templateMap[templateChoice] || template;
    }


  console.log(`\n⏳ Scaffolding and compiling "${businessName}" into ./${projectName}...`);

  try {
    const result = await createSiteSpecProject({
      projectName,
      businessName,
      template
    });

    console.log(`\n✓ Site created successfully at ${result.targetDir}`);
    console.log(`✓ Generated ${result.generatedFilesCount} production files from canonical specification.`);
    console.log("\nNext steps:");
    console.log(`  cd ${projectName}`);
    console.log("  npm install");
    console.log("  npm run dev\n");
  } catch (err: any) {
    console.error(`\n❌ Error creating site: ${err.message}\n`);
    process.exit(1);
  }
}

main();
