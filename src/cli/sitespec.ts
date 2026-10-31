#!/usr/bin/env node
import fs from "node:fs";
import path from "node:path";
import { computeContentHash } from "../canonical/hash.js";
import { formatSiteSpec, parseSiteSpec } from "../canonical/serializer.js";
import { AdapterCapabilityManifest, checkAdapterCompatibility } from "../governance/capabilities.js";
import { exportJsonSchema } from "../schema/index.js";
import { renderPreviewHtml, startPreviewServer } from "../preview/server.js";
import { SiteSpecV1 } from "../types/sitespec.js";
import { validateSiteSpec } from "../validator/index.js";

function printUsage(): void {
  console.log(`Usage:
  sitespec validate <file.sitespec.yaml|json> [--verify-hash] [--strict-warnings] [--json]
  sitespec generate <file.sitespec.yaml|json> [--target astro|wordpress] [--out-dir <path>] [--clean]
  sitespec synthesize --input-dir <path> --out-dir <path> [--approve <approver-name>]
  sitespec preview <file.sitespec.yaml|json> [--port 4173] [--out preview.html]
  sitespec hash <file.sitespec.yaml|json> [--write]
  sitespec check-compat <file.sitespec.yaml|json> --manifest <adapter-manifest.json>
  sitespec export-schema [--out schemas/v1/sitespec.schema.json]
`);
}

function main(): void {
  const args = process.argv.slice(2);
  const command = args[0];

  if (!command || command === "--help" || command === "-h") {
    printUsage();
    process.exit(0);
  }

  if (command === "validate") {
    const fileArg = args[1];
    if (!fileArg) {
      console.error("Error: Missing specification file path.");
      process.exit(1);
    }
    const verifyHash = args.includes("--verify-hash");
    const strictWarnings = args.includes("--strict-warnings");
    const asJson = args.includes("--json");

    const filePath = path.resolve(process.cwd(), fileArg);
    const content = fs.readFileSync(filePath, "utf8");
    const result = validateSiteSpec(content, { verifyContentHash: verifyHash });

    if (asJson) {
      console.log(
        JSON.stringify(
          {
            valid: result.valid,
            readyForGeneration: result.readyForGeneration,
            computedContentHash: result.computedContentHash,
            errors: result.errors,
            warnings: result.warnings
          },
          null,
          2
        )
      );
    } else {
      console.log(`SiteSpec v1 Validation: ${result.valid ? "PASS" : "FAIL"}`);
      console.log(`Ready for Generation:   ${result.readyForGeneration ? "YES" : "NO"}`);
      if (result.computedContentHash) {
        console.log(`Computed Content Hash:  ${result.computedContentHash}`);
      }
      console.log(`Errors: ${result.errors.length} | Warnings: ${result.warnings.length}`);
      for (const err of result.errors) {
        console.error(`  [ERROR] [${err.code}] ${err.path}: ${err.message}`);
      }
      for (const warn of result.warnings) {
        console.warn(`  [WARN]  [${warn.code}] ${warn.path}: ${warn.message}`);
      }
    }

    if (!result.valid || (strictWarnings && result.warnings.length > 0)) {
      process.exit(1);
    }
    process.exit(0);
  }

  if (command === "preview") {
    const fileArg = args[1] || "examples/veridian-peak-advisory.sitespec.yaml";
    const filePath = path.resolve(process.cwd(), fileArg);
    if (!fs.existsSync(filePath)) {
      console.error(`Error: Specification file not found at ${filePath}`);
      process.exit(1);
    }

    const outIdx = args.indexOf("--out");
    if (outIdx !== -1 && args[outIdx + 1]) {
      const outPath = path.resolve(process.cwd(), args[outIdx + 1]);
      const rawContent = fs.readFileSync(filePath, "utf8");
      const html = renderPreviewHtml(rawContent, path.basename(filePath));
      fs.mkdirSync(path.dirname(outPath), { recursive: true });
      fs.writeFileSync(outPath, html, "utf8");
      console.log(`Exported standalone HTML preview to ${args[outIdx + 1]}`);
      process.exit(0);
    }

    const portIdx = args.indexOf("--port");
    const port = portIdx !== -1 && args[portIdx + 1] ? Number(args[portIdx + 1]) : 4173;
    startPreviewServer(filePath, port);
    return;
  }

  if (command === "hash") {
    const fileArg = args[1];
    if (!fileArg) {
      console.error("Error: Missing specification file path.");
      process.exit(1);
    }
    const writeInPlace = args.includes("--write");
    const filePath = path.resolve(process.cwd(), fileArg);
    const content = fs.readFileSync(filePath, "utf8");
    const parsed = parseSiteSpec(content);
    const digest = computeContentHash(parsed);

    if (writeInPlace) {
      if (parsed.metadata && typeof parsed.metadata === "object") {
        (parsed.metadata as Record<string, unknown>).contentHash = digest;
      }
      const ext = filePath.endsWith(".json") ? "json" : "yaml";
      const formatted = formatSiteSpec(parsed as unknown as SiteSpecV1, ext);
      fs.writeFileSync(filePath, formatted, "utf8");
      console.log(`Updated contentHash in ${fileArg}: ${digest}`);
    } else {
      console.log(digest);
    }
    process.exit(0);
  }

  if (command === "check-compat") {
    const fileArg = args[1];
    const manifestIdx = args.indexOf("--manifest");
    const manifestArg = manifestIdx !== -1 ? args[manifestIdx + 1] : undefined;

    if (!fileArg || !manifestArg) {
      console.error("Error: Usage: sitespec check-compat <spec-file> --manifest <manifest.json>");
      process.exit(1);
    }

    const specPath = path.resolve(process.cwd(), fileArg);
    const manifestPath = path.resolve(process.cwd(), manifestArg);

    const specContent = fs.readFileSync(specPath, "utf8");
    const validation = validateSiteSpec(specContent);
    if (!validation.valid || !validation.document) {
      console.error(`Error: Specification '${fileArg}' is invalid and cannot run capability pre-flight.`);
      process.exit(1);
    }

    const manifest = JSON.parse(fs.readFileSync(manifestPath, "utf8")) as AdapterCapabilityManifest;
    const report = checkAdapterCompatibility(validation.document, manifest);

    console.log(
      `Capability Pre-Flight [${report.adapterId} (${report.role})]: ${
        report.compatible ? "COMPATIBLE" : "INCOMPATIBLE"
      }`
    );
    for (const unmet of report.unmetCapabilities) {
      console.error(`  [UNMET] ${unmet.path} (${unmet.requestedCapability}): ${unmet.reason}`);
    }

    process.exit(report.compatible ? 0 : 1);
  }

  if (command === "generate") {
    const fileArg = args[1];
    if (!fileArg) {
      console.error("Error: Missing specification file path.");
      process.exit(1);
    }
    const targetIdx = args.indexOf("--target");
    const target = targetIdx !== -1 ? args[targetIdx + 1] : "astro";
    const outIdx = args.indexOf("--out-dir");
    const outDir = outIdx !== -1 ? args[outIdx + 1] : "./dist/generated-site";
    const cleanMode = args.includes("--clean");

    if (target !== "astro" && target !== "wordpress") {
      console.error(`Error: Unsupported target adapter '${target}'. Only 'astro' and 'wordpress' are supported.`);
      process.exit(1);
    }

    const filePath = path.resolve(process.cwd(), fileArg);
    const content = fs.readFileSync(filePath, "utf8");
    const spec = parseSiteSpec(content);

    if (target === "wordpress") {
      const wpAdapterModulePath = path.resolve(process.cwd(), "packages/wordpress-adapter/dist/index.js");
      import(wpAdapterModulePath)
        .then(async ({ compileWordPressAdapter }) => {
          const resolvedOutDir = path.resolve(process.cwd(), outDir);
          const bundle = compileWordPressAdapter(spec);

          if (cleanMode && fs.existsSync(resolvedOutDir)) {
            fs.rmSync(resolvedOutDir, { recursive: true, force: true });
          }

          for (const file of bundle.files) {
            const targetFilePath = path.join(resolvedOutDir, file.relativePath);
            fs.mkdirSync(path.dirname(targetFilePath), { recursive: true });
            fs.writeFileSync(targetFilePath, file.content, "utf8");
          }

          console.log(`✅ Generated WordPress plugin at: ${resolvedOutDir}`);
          console.log(`   Files written (${bundle.files.length}): ${bundle.files.map((f: any) => f.relativePath).join(", ")}`);
          console.log(`   CPTs registered: ${Object.keys(bundle.manifest.cpts).join(", ") || "none"}`);
          console.log(`   Taxonomies registered: ${Object.keys(bundle.manifest.taxonomies).join(", ") || "none"}`);
          process.exit(0);
        })
        .catch((err) => {
          console.error("Fatal WordPress generator error:", err);
          process.exit(2);
        });
      return;
    }

    // Dynamically load generator at runtime without static rootDir coupling
    const generatorModulePath = path.resolve(process.cwd(), "packages/astro-generator/src/index.js");
    import(generatorModulePath)
      .then(async ({ generateAstroSite }) => {
        const result = await generateAstroSite(spec, {
          outDir: path.resolve(process.cwd(), outDir),
          mode: cleanMode ? "clean" : "sync"
        });

        if (!result.success) {
          console.error("❌ Generation failed with diagnostics:");
          for (const d of result.diagnostics) {
            console.error(`  [${d.level.toUpperCase()}] ${d.code}: ${d.message} (${d.path || 'root'})`);
          }
          process.exit(1);
        }

        console.log(`✅ Generated Astro site at: ${result.outDir}`);
        console.log(`   Routes (${result.routesGenerated.length}): ${result.routesGenerated.join(", ")}`);
        console.log(`   Files written: ${result.filesWritten.length}, removed: ${result.filesRemoved.length}`);
        console.log(`   Completed in ${result.durationMs}ms`);
        process.exit(0);
      })
      .catch((err) => {
        console.error("Fatal generator error:", err);
        process.exit(2);
      });
    return;
  }

  if (command === "synthesize") {
    const inputIdx = args.indexOf("--input-dir");
    const inputDir = inputIdx !== -1 ? args[inputIdx + 1] : undefined;
    const outIdx = args.indexOf("--out-dir");
    const outDir = outIdx !== -1 ? args[outIdx + 1] : "./dist/synthesized-spec";
    const approveIdx = args.indexOf("--approve");
    const approver = approveIdx !== -1 ? args[approveIdx + 1] : undefined;

    if (!inputDir) {
      console.error("Error: Missing required --input-dir <path> argument.");
      printUsage();
      process.exit(1);
    }

    const generatorModulePath = path.resolve(process.cwd(), "packages/sitespec-generator/dist/index.js");
    import(generatorModulePath)
      .then(async ({ GeneratorService, ApprovalService }) => {
        const resolvedInputDir = path.resolve(process.cwd(), inputDir);
        const resolvedOutDir = path.resolve(process.cwd(), outDir);

        console.log(`Ingesting blueprints from ${resolvedInputDir}...`);
        const generator = new GeneratorService();
        const result = await generator.generateFromDirectory(resolvedInputDir);
        await generator.writeArtifacts(resolvedOutDir, result);

        if (!result.success) {
          console.error(`❌ Synthesis generated ${result.diagnostics.length} diagnostic issues.`);
          process.exit(1);
        }

        console.log(`✅ Candidate SiteSpec synthesized at: ${resolvedOutDir}`);
        console.log(`   Canonical Content Hash: ${result.contentHash}`);

        if (approver) {
          const specPath = path.join(resolvedOutDir, "sitespec.json");
          const approval = new ApprovalService();
          const approved = await approval.approveSpecification(specPath, approver);
          console.log(`✅ Specification approved by '${approver}'!`);
          console.log(`   Locked Content Hash: ${approved.contentHash}`);
        }

        process.exit(0);
      })
      .catch((err) => {
        console.error("Fatal synthesis error:", err);
        process.exit(2);
      });
    return;
  }

  if (command === "export-schema") {
    const outIdx = args.indexOf("--out");
    const outArg = outIdx !== -1 ? args[outIdx + 1] : "schemas/v1/sitespec.schema.json";
    const outPath = path.resolve(process.cwd(), outArg);
    const schemaObj = exportJsonSchema();
    fs.mkdirSync(path.dirname(outPath), { recursive: true });
    fs.writeFileSync(outPath, JSON.stringify(schemaObj, null, 2) + "\n", "utf8");
    console.log(`Exported JSON Schema Draft 2020-12 to ${outArg}`);
    process.exit(0);
  }

  console.error(`Unknown command '${command}'.`);
  printUsage();
  process.exit(1);
}

main();

