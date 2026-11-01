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
import { createVisualizationContext, renderShellHtml, exportStandaloneHtmlBundle, globalRegistry } from "@sitespec/blueprint-visualizer";
import {
  renderSitemapViewer,
  renderNavigationViewer,
  renderBusinessViewer,
  renderOfferingsViewer,
  renderJourneyViewer,
  renderContentEntityExplorer,
  renderDesignSystemViewer,
  renderSiteSpecViewer,
  renderLineageViewer
} from "@sitespec/sitespec-explorer";
import { renderGovernanceDashboard } from "@sitespec/blueprint-visualizer";
import { BlueprintDiffService } from "@sitespec/blueprint-diff";
import http from "node:http";

// Register all modular blueprint visualizer views
globalRegistry.register("sitemap", renderSitemapViewer);
globalRegistry.register("navigation", renderNavigationViewer);
globalRegistry.register("user-journeys", renderJourneyViewer);
globalRegistry.register("content-model", renderContentEntityExplorer);
globalRegistry.register("design-tokens", renderDesignSystemViewer);
globalRegistry.register("sitespec", renderSiteSpecViewer);
globalRegistry.register("traceability", renderLineageViewer);
globalRegistry.register("governance", renderGovernanceDashboard);

function printUsage(): void {
  console.log(`Usage:
  sitespec validate <file.sitespec.yaml|json> [--verify-hash] [--strict-warnings] [--json]
  sitespec diff <file-v1.yaml|json> <file-v2.yaml|json> [--html] [--out diff.html] [--json]
  sitespec preview <file.sitespec.yaml|json> [--port 4173] [--out preview.html]
  sitespec visualize <blueprint-or-sitespec> [--port 4200] [--out bundle.html]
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

  if (command === "visualize") {
    const fileArg = args[1] || "examples/veridian-peak-advisory.sitespec.yaml";
    const filePath = path.resolve(process.cwd(), fileArg);
    if (!fs.existsSync(filePath)) {
      console.error(`Error: Blueprint/specification file not found at ${filePath}`);
      process.exit(1);
    }

    const context = createVisualizationContext(filePath);

    const outIdx = args.indexOf("--out");
    if (outIdx !== -1 && args[outIdx + 1]) {
      const outPath = path.resolve(process.cwd(), args[outIdx + 1]);
      exportStandaloneHtmlBundle(context, outPath);
      console.log(`Exported standalone review bundle to ${args[outIdx + 1]}`);
      process.exit(0);
    }

    const portIdx = args.indexOf("--port");
    const port = portIdx !== -1 && args[portIdx + 1] ? Number(args[portIdx + 1]) : 4200;

    const server = http.createServer((req, res) => {
      const url = new URL(req.url || "/", `http://localhost:${port}`);
      const viewQuery = url.searchParams.get("view");
      if (viewQuery && globalRegistry.has(viewQuery as any)) {
        context.activeView = viewQuery as any;
      }
      const html = renderShellHtml(context);
      res.writeHead(200, { "Content-Type": "text/html; charset=utf-8" });
      res.end(html);
    });

    server.listen(port, () => {
      console.log(`\n======================================================`);
      console.log(`  SiteSpec Blueprint Visualizer v1 (Review Mode)`);
      console.log(`  Exploring: ${path.basename(filePath)}`);
      console.log(`  Review URL: http://localhost:${port}`);
      console.log(`======================================================\n`);
    });
    return;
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

  if (command === "diff") {
    const file1Arg = args[1];
    const file2Arg = args[2];
    if (!file1Arg || !file2Arg) {
      console.error("Error: Usage: sitespec diff <file-v1> <file-v2> [--html] [--out diff.html] [--json]");
      process.exit(1);
    }

    const path1 = path.resolve(process.cwd(), file1Arg);
    const path2 = path.resolve(process.cwd(), file2Arg);

    if (!fs.existsSync(path1) || !fs.existsSync(path2)) {
      console.error(`Error: One or both files not found: ${file1Arg}, ${file2Arg}`);
      process.exit(1);
    }

    const diffService = new BlueprintDiffService();
    const snap1 = diffService.getTimelineService().loadSnapshotFromFile(path1);
    const snap2 = diffService.getTimelineService().loadSnapshotFromFile(path2);

    const report = diffService.compare(snap1.spec, snap2.spec, {
      sourceVersionName: path.basename(file1Arg),
      targetVersionName: path.basename(file2Arg)
    });

    const asJson = args.includes("--json");
    const asHtml = args.includes("--html");

    if (asJson) {
      console.log(JSON.stringify(report, null, 2));
      process.exit(0);
    }

    if (asHtml) {
      const outIdx = args.indexOf("--out");
      const outArg = outIdx !== -1 ? args[outIdx + 1] : "diff-report.html";
      const outPath = path.resolve(process.cwd(), outArg);
      const html = diffService.renderHtml(report);
      fs.writeFileSync(outPath, html, "utf8");
      console.log(`Generated HTML Diff Report at ${outArg}`);
      process.exit(0);
    }

    // Default: Terminal formatting
    console.log(diffService.renderTerminal(report));
    process.exit(0);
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

