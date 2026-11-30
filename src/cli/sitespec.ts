#!/usr/bin/env node
import fs from "node:fs";
import path from "node:path";
import { computeContentHash } from "../canonical/hash.js";
import { formatSiteSpec, parseSiteSpec } from "../canonical/serializer.js";
import { resolveSpecFile } from "../canonical/spec-resolver.js";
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
import { RefinementAssistantService } from "@sitespec/refinement-assistant";
import { handleReviewCli } from "@sitespec/review-workflow";
import { handleTimelineCli, renderTimelineViewer } from "@sitespec/timeline-visualizer";
import { handleAnalystCli } from "@sitespec/cli-analyst";
import { initializeSiteSpec, ARCHETYPES, DEFAULT_TEMPLATE, SAMPLE_TEMPLATES } from "./init-command.js";
import { runGenerateCommand } from "./generate-command.js";
import { stampContentHash } from "./content-hash-stamp.js";
import { REFERENCE_PROJECT_SPEC } from "./reference-project.js";
import { LivePreview } from "../preview/live-preview.js";
import { startStudioServer } from "../studio/server.js";
import { spinHeadlessWorkspace } from "./spin-orchestrator.js";
import { generateSiteSpecFromDiscovery } from "../studio/discovery-engine.js";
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
globalRegistry.register("timeline", renderTimelineViewer);

function printUsage(): void {
  console.log(`Usage:
  sitespec studio [--port 3456] [--dir <workspace>] [--out <dir>]
  sitespec spin <project-name> [--archetype professional-services|local-business|saas|contractor] [--cms payload|none] [--out <dir>]
  sitespec init [--name "Site Name"] [--template research-first|professional-services|local-business|saas|enterprise|contractor] [--out <dir>]   (default: research-first)
  sitespec generate <file.sitespec.yaml|json> [--out <dir>] [--clean] [--draft] [--strict-warnings] [--cms payload|none]\n    (refuses unless the spec is valid, approved, hash-verified and free of TODO placeholders; --draft builds a preview anyway)

  sitespec validate <file.sitespec.yaml|json> [--verify-hash] [--strict-warnings] [--json]
  sitespec diff <file-v1.yaml|json> <file-v2.yaml|json> [--html] [--out diff.html] [--json]
  sitespec dev <file.sitespec.yaml> [--port 4400] [--no-install]
    (live preview: the real generated site, rebuilt every time you save the spec)

  sitespec preview <file.sitespec.yaml|json> [--port 4173] [--out preview.html]
  sitespec visualize <blueprint-or-sitespec> [--port 4200] [--out bundle.html]
  sitespec hash <file.sitespec.yaml|json> [--write]
  sitespec check-compat <file.sitespec.yaml|json> --manifest <adapter-manifest.json>
  sitespec export-schema [--out schemas/v1/sitespec.schema.json]
  sitespec refine <prompt> [--spec <file>] [--author <name>] [--json]
  sitespec proposals list|show|apply|reject <id> [--reason <text>] [--spec <file>]
  sitespec review create|show|list [--target <type>] [--id <id>] [--title <title>]
  sitespec timeline list|inspect|why <arg>
  sitespec analyst ask "<question>"
  sitespec analyst changes|objectives|blocked|unused|risks
  sitespec validate:project --id <id> [--refine <mutation>]
  sitespec validate:matrix
  sitespec validate:dashboard [--out <file.json>]
`);
}


function main(): void {
  const args = process.argv.slice(2);
  const command = args[0];

  if (!command || command === "--help" || command === "-h") {
    printUsage();
    process.exit(0);
  }

  if (command === "spin") {
    const projectName = args[1] || "my-sitespec-site";
    let archetype = "saas";
    let cms: "payload" | "none" = "payload";
    let outDir = path.join("demo-sites", projectName);

    for (let i = 2; i < args.length; i++) {
      if (args[i] === "--archetype" && args[i + 1]) {
        archetype = args[i + 1];
        i++;
      } else if (args[i] === "--cms" && args[i + 1]) {
        cms = args[i + 1] === "none" ? "none" : "payload";
        i++;
      } else if (args[i] === "--out" && args[i + 1]) {
        outDir = args[i + 1];
        i++;
      }
    }

    const spec = generateSiteSpecFromDiscovery({
      businessName: projectName
        .split(/[-_]/)
        .map(w => w.charAt(0).toUpperCase() + w.slice(1))
        .join(" "),
      archetype: archetype as any
    });

    console.log(`\n🚀 Spinning up ${cms === "payload" ? "Headless Monorepo" : "Static Website"} for "${projectName}"...`);
    spinHeadlessWorkspace(spec, {
      outDir,
      cms,
      projectName,
      clean: true
    })
      .then((res) => {
        console.log(`✓ Workspace created at: ${res.outDir}`);
        console.log(`  Emitted apps: ${res.appsEmitted.join(", ")}`);
        console.log(`  Generated ${res.filesWritten.length} files.`);
        if (res.isMonorepo) {
          console.log(`\nNext steps:`);
          console.log(`  cd ${outDir}`);
          console.log(`  pnpm install`);
          console.log(`  pnpm dev`);
          console.log(`\n  • Astro Frontend:    http://localhost:4321`);
          console.log(`  • Payload CMS Admin: http://localhost:3000/admin\n`);
        } else {
          console.log(`\nNext steps:`);
          console.log(`  cd ${outDir}`);
          console.log(`  pnpm install`);
          console.log(`  pnpm dev\n`);
        }
        process.exit(0);
      })
      .catch((err: any) => {
        console.error(`Error spinning workspace: ${err.message}`);
        process.exit(1);
      });
    return;
  }

  if (command === "studio") {
    let port = 3456;
    let outDir = path.resolve(process.cwd(), "studio-site");
    let workspaceDir: string | undefined = undefined;

    for (let i = 1; i < args.length; i++) {
      if (args[i] === "--port" && args[i + 1]) {
        port = parseInt(args[i + 1], 10) || 3456;
        i++;
      } else if (args[i] === "--out" && args[i + 1]) {
        outDir = path.resolve(process.cwd(), args[i + 1]);
        i++;
      } else if ((args[i] === "--dir" || args[i] === "--workspace") && args[i + 1]) {
        workspaceDir = path.resolve(process.cwd(), args[i + 1]);
        i++;
      }
    }

    startStudioServer({ port, outDir, workspaceDir });
    return;
  }

  if (command === "init") {

    let name = "My New Website";
    let template = DEFAULT_TEMPLATE;
    let outDir = ".";

    for (let i = 1; i < args.length; i++) {
      if (args[i] === "--name" && args[i + 1]) {
        name = args[i + 1];
        i++;
      } else if (args[i] === "--template" && args[i + 1]) {
        template = args[i + 1];
        i++;
      } else if (args[i] === "--out" && args[i + 1]) {
        outDir = args[i + 1];
        i++;
      }
    }

    try {
      const res = initializeSiteSpec({ name, template, outDir });
      console.log(`✓ Created new SiteSpec blueprint at ${res.outPath} using "${template}" template.`);
      if (SAMPLE_TEMPLATES.includes(template)) {
        console.log(`\n⚠ "${template}" is a complete sample site for a fictional business. Only the site name and domain were replaced;`);
        console.log(`  all other copy (descriptions, legal text, contacts, audiences) still belongs to the sample.`);
        console.log(`  For a real project, start blank instead: sitespec init --name "${name}" --template research-first`);
        console.log(`\nNext steps:`);
        console.log(`  1. Replace the sample copy in: ${res.outPath}`);
        console.log(`  2. Validate: sitespec validate ${res.outPath}`);
        console.log(`  3. Generate website: sitespec generate ${res.outPath}`);
      } else {
        console.log(`\nNext steps (research first, then structure, then build):`);
        console.log(`  1. Fill in audiences and goals, then record research sources and findings in: ${res.outPath}`);
        console.log(`  2. Replace each TODO (find them with: grep -n TODO ${res.outPath})`);
        console.log(`  3. Validate as you go: sitespec validate ${res.outPath} --strict-warnings`);
        console.log(`  4. Re-stamp the content hash after editing: sitespec hash ${res.outPath} --write`);
        console.log(`  5. Generate website: sitespec generate ${res.outPath}`);
        console.log(`\nFull walkthrough: docs/research-to-spec.md`);
      }
      process.exit(0);
    } catch (err: any) {
      console.error(`Error initializing SiteSpec: ${err.message}`);
      process.exit(1);
    }
  }

  if (command === "generate") {
    const fileArg = args[1];
    if (!fileArg) {
      console.error("Error: Missing specification file path.");
      process.exit(1);
    }

    let outDir = "dist-site";
    let clean = false;
    let draft = false;
    let strictWarnings = false;

    for (let i = 2; i < args.length; i++) {
      if (args[i] === "--out" && args[i + 1]) {
        outDir = args[i + 1];
        i++;
      } else if (args[i] === "--clean") {
        clean = true;
      } else if (args[i] === "--draft") {
        draft = true;
      } else if (args[i] === "--strict-warnings") {
        strictWarnings = true;
      }
    }

    runGenerateCommand({ specFile: fileArg, outDir, clean, draft, strictWarnings })
      .then((res) => {
        console.log(`✓ Successfully compiled ${res.draft ? "DRAFT " : ""}website to ${res.outDir}`);
        console.log(`  Generated ${res.filesCount} production files.`);
        process.exit(0);
      })
      .catch((err: any) => {
        console.error(`Error compiling SiteSpec: ${err.message}`);
        process.exit(1);
      });
    return;
  }

  if (command === "validate") {
    let fileArg = args[1];
    if (!fileArg || fileArg.startsWith("--")) {
      const cwdSpec = path.join(process.cwd(), "sitespec.yaml");
      if (fs.existsSync(cwdSpec)) {
        fileArg = cwdSpec;
      } else {
        fileArg = REFERENCE_PROJECT_SPEC;
      }
    }
    const verifyHash = args.includes("--verify-hash");
    const strictWarnings = args.includes("--strict-warnings");
    const asJson = args.includes("--json");

    const resolvedPath = path.resolve(process.cwd(), fileArg);
    if (!fs.existsSync(resolvedPath)) {
      console.error(`Error: Specification file not found at ${resolvedPath}`);
      process.exit(1);
    }
    let filePath: string;
    try {
      filePath = resolveSpecFile(resolvedPath);
    } catch (err) {
      console.error(`Error: ${(err as Error).message}`);
      process.exit(1);
    }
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
    const fileArg = args[1] || REFERENCE_PROJECT_SPEC;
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

  if (command === "dev") {
    let fileArg = args[1];
    if (!fileArg || fileArg.startsWith("--")) {
      const cwdSpec = path.join(process.cwd(), "sitespec.yaml");
      if (fs.existsSync(cwdSpec)) {
        fileArg = cwdSpec;
      } else {
        fileArg = REFERENCE_PROJECT_SPEC;
      }
    }
    const resolvedPath = path.resolve(process.cwd(), fileArg);
    if (!fs.existsSync(resolvedPath)) {
      console.error(`Error: Specification file not found at ${resolvedPath}`);
      process.exit(1);
    }
    let filePath: string;
    try {
      filePath = resolveSpecFile(resolvedPath);
    } catch (err) {
      console.error(`Error: ${(err as Error).message}`);
      process.exit(1);
    }
    const portIdx = args.indexOf("--port");
    const port = portIdx !== -1 && args[portIdx + 1] ? Number(args[portIdx + 1]) : 4400;

    const live = new LivePreview({ specFile: filePath, port, install: !args.includes("--no-install"), log: (line) => console.log(line) });
    let announced = false;
    live.on("status", (s) => {
      if (announced || !s.shellUrl) return;
      announced = true;
      console.log(`\nSiteSpec live preview\n  Spec:     ${filePath}\n  Preview:  ${s.shellUrl}\n\nSave the spec to update the preview. Press Ctrl+C to stop.\n`);
    });
    const shutdown = (): void => {
      void live.stop().then(() => process.exit(0));
    };
    process.on("SIGINT", shutdown);
    process.on("SIGTERM", shutdown);
    live.start().catch((err) => {
      console.error(`Error: ${(err as Error).message}`);
      process.exit(1);
    });
    return;
  }

  if (command === "preview") {
    const fileArg = args[1] || REFERENCE_PROJECT_SPEC;
    const resolvedPath = path.resolve(process.cwd(), fileArg);
    if (!fs.existsSync(resolvedPath)) {
      console.error(`Error: Specification file not found at ${resolvedPath}`);
      process.exit(1);
    }
    let filePath: string;
    try {
      filePath = resolveSpecFile(resolvedPath);
    } catch (err) {
      console.error(`Error: ${(err as Error).message}`);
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
    const resolvedPath = path.resolve(process.cwd(), fileArg);
    if (!fs.existsSync(resolvedPath)) {
      console.error(`Error: Specification file not found at ${resolvedPath}`);
      process.exit(1);
    }
    const filePath = resolveSpecFile(resolvedPath);
    const content = fs.readFileSync(filePath, "utf8");
    const parsed = parseSiteSpec(content);
    const digest = computeContentHash(parsed);

    if (writeInPlace) {
      // Edit only the hash value so the author's key order and comments survive.
      let updated = stampContentHash(content, digest);
      if (updated === null) {
        // No existing contentHash entry to edit in place: fall back to re-serializing the document.
        if (parsed.metadata && typeof parsed.metadata === "object") {
          (parsed.metadata as Record<string, unknown>).contentHash = digest;
        }
        const ext = filePath.endsWith(".json") ? "json" : "yaml";
        updated = formatSiteSpec(parsed as unknown as SiteSpecV1, ext);
      }
      fs.writeFileSync(filePath, updated, "utf8");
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

    const resolvedSpec = path.resolve(process.cwd(), fileArg);
    if (!fs.existsSync(resolvedSpec)) {
      console.error(`Error: Specification file not found at ${resolvedSpec}`);
      process.exit(1);
    }
    const specPath = resolveSpecFile(resolvedSpec);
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

  if (command === "refine") {
    const promptArg = args[1];
    if (!promptArg) {
      console.error("Error: Missing refinement prompt text.");
      process.exit(1);
    }

    const specIdx = args.indexOf("--spec");
    const specArg = specIdx !== -1 ? args[specIdx + 1] : REFERENCE_PROJECT_SPEC;
    const authorIdx = args.indexOf("--author");
    const authorArg = authorIdx !== -1 ? args[authorIdx + 1] : "CLI User";
    const asJson = args.includes("--json");

    const specPath = path.resolve(process.cwd(), specArg);
    let baselineSpec: any = {};
    if (fs.existsSync(specPath)) {
      const raw = fs.readFileSync(specPath, "utf8");
      baselineSpec = parseSiteSpec(raw);
    }

    const assistant = new RefinementAssistantService();
    assistant.requestRefinement(promptArg, baselineSpec, baselineSpec.version || "1.0.0", authorArg)
      .then((result: any) => {
        if (asJson) {
          console.log(JSON.stringify(result, null, 2));
          process.exit(0);
        }

        console.log("\n=======================================================");
        console.log("       AI REFINEMENT ASSISTANT PROPOSAL");
        console.log("=======================================================\n");
        console.log(`Proposal ID: ${result.proposal.id}`);
        console.log(`Prompt: "${result.proposal.sourceRequest}"`);
        console.log(`Status: ${result.proposal.status}`);
        console.log(`Intent Category: ${result.proposal.intent.primaryCategory} (Confidence: ${(result.proposal.intent.confidence * 100).toFixed(0)}%)`);
        console.log(`Summary: ${result.proposal.intent.summary}\n`);

        console.log("PROPOSED OPERATIONS:");
        for (const op of result.proposal.proposedOperations) {
          console.log(`  [${op.action.toUpperCase()}] ${op.target}`);
          if (op.rationale) {
            console.log(`    ↳ Rationale: ${op.rationale}`);
          }
        }

        console.log("\nBLUEPRINT IMPACT SUMMARY:");
        console.log(`  Architecture:   ${result.impactReport.blueprints.architecture.state} (${result.impactReport.blueprints.architecture.changeCount} changes)`);
        console.log(`  Content Model:  ${result.impactReport.blueprints.contentModel.state} (${result.impactReport.blueprints.contentModel.changeCount} changes)`);
        console.log(`  Design System:  ${result.impactReport.blueprints.designSystem.state} (${result.impactReport.blueprints.designSystem.changeCount} changes)`);
        console.log(`  Downstream:     ${result.impactReport.downstreamImpacts.length} adapter targets evaluated`);

        console.log(`\nDiff Summary: ${result.proposal.diff?.summaryText || "No changes"}`);
        console.log("\nTo review, run:");
        console.log(`  sitespec proposals show ${result.proposal.id}`);
        console.log(`  sitespec proposals apply ${result.proposal.id}\n`);
        process.exit(0);
      })
      .catch((err: any) => {
        console.error("Refinement error:", err.message);
        process.exit(1);
      });
    return;
  }

  if (command === "proposals") {
    const subCmd = args[1] || "list";
    const assistant = new RefinementAssistantService();

    if (subCmd === "list") {
      assistant.listProposals().then((proposals: any[]) => {
        if (proposals.length === 0) {
          console.log("No pending or historical proposals found.");
          process.exit(0);
        }
        console.log("\nSTAGED REFINEMENT PROPOSALS:\n");
        for (const p of proposals) {
          console.log(`• [${p.status}] ${p.id} - "${p.sourceRequest}" (${p.proposedOperations.length} ops)`);
        }
        console.log("");
        process.exit(0);
      });
      return;
    }

    if (subCmd === "show") {
      const propId = args[2];
      if (!propId) {
        console.error("Error: Missing proposal ID.");
        process.exit(1);
      }
      assistant.getProposal(propId).then((p: any) => {
        if (!p) {
          console.error(`Proposal not found: ${propId}`);
          process.exit(1);
        }
        console.log(JSON.stringify(p, null, 2));
        process.exit(0);
      });
      return;
    }

    if (subCmd === "reject") {
      const propId = args[2];
      const reasonIdx = args.indexOf("--reason");
      const reason = reasonIdx !== -1 ? args[reasonIdx + 1] : "Rejected by reviewer";
      assistant.reviewProposal(propId, "REJECT", "CLI Reviewer", reason).then((review: any) => {
        console.log(`Proposal ${propId} status updated to REJECTED.`);
        process.exit(0);
      }).catch((err: any) => {
        console.error("Error:", err.message);
        process.exit(1);
      });
      return;
    }

    if (subCmd === "apply") {
      const propId = args[2];
      const specIdx = args.indexOf("--spec");
      const specArg = specIdx !== -1 ? args[specIdx + 1] : REFERENCE_PROJECT_SPEC;
      const specPath = path.resolve(process.cwd(), specArg);
      let baselineSpec: any = {};
      if (fs.existsSync(specPath)) {
        baselineSpec = parseSiteSpec(fs.readFileSync(specPath, "utf8"));
      }

      // First approve if still pending
      assistant.reviewProposal(propId, "APPROVE", "CLI Reviewer")
        .then(() => assistant.applyApprovedProposal(propId, baselineSpec, "CLI Reviewer"))
        .then((res: any) => {
          console.log(`\nSuccessfully applied proposal ${propId}!`);
          console.log(`Created new revision: ${res.newRevisionId}`);
          console.log(`Audit Lineage Hash: ${res.auditRecord.lineageHash}`);
          process.exit(0);
        })
        .catch((err: any) => {
          console.error("Error applying proposal:", err.message);
          process.exit(1);
        });
      return;
    }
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

  if (command === "review") {
    handleReviewCli(args.slice(1))
      .then((out: string) => {
        console.log(out);
        process.exit(0);
      })
      .catch((err: any) => {
        console.error("Review error:", err.message);
        process.exit(1);
      });
    return;
  }

  if (command === "timeline") {
    handleTimelineCli(args.slice(1))
      .then((out: string) => {
        console.log(out);
        process.exit(0);
      })
      .catch((err: any) => {
        console.error("Timeline error:", err.message);
        process.exit(1);
      });
    return;
  }

  if (command === "analyst") {
    handleAnalystCli(args.slice(1))
      .then((out: string) => {
        if (out) console.log(out);
        process.exit(0);
      })
      .catch((err: any) => {
        console.error("Analyst error:", err.message);
        process.exit(1);
      });
    return;
  }

  if (command === "validate:project" || command === "validate:matrix" || command === "validate:dashboard") {
    // Dynamically import factory validation engine from workspace package
    import("@sitespec/factory-validation-engine")
      .then(({ ArchetypeRegistry, LifecycleRunner, SmokeRunner, ScorecardAggregator, RefinementRunner, DashboardAggregator, DashboardReporter }: any) => {
        if (command === "validate:project") {
          const idIdx = args.indexOf("--id");
          const id = idIdx !== -1 ? args[idIdx + 1] : undefined;
          if (!id) {
            console.error("Error: Missing --id argument.");
            process.exit(1);
          }
          const archetype = ArchetypeRegistry.getArchetype(id);
          if (!archetype) {
            console.error(`Error: Unknown archetype "${id}".`);
            process.exit(1);
          }
          LifecycleRunner.runCompleteLifecycle(archetype);
          const smoke = SmokeRunner.verifyBuildAndSmoke(archetype);
          const refineIdx = args.indexOf("--refine");
          let refinementResult;
          if (refineIdx !== -1) {
            refinementResult = RefinementRunner.runScenario(archetype, args[refineIdx + 1] as any);
          }
          const scorecard = ScorecardAggregator.calculate(archetype, smoke, refinementResult);
          console.log(`\nProject Validation Scorecard: ${archetype.name} [${archetype.id}]`);
          console.log(`Overall Score: ${scorecard.overallScore}/100 (${scorecard.passed ? "PASS" : "FAIL"})`);
          console.log(`  - Planning:    ${scorecard.planningQuality.score}/100`);
          console.log(`  - SiteSpec:    ${scorecard.siteSpecQuality.score}/100`);
          console.log(`  - Generated:   ${scorecard.generatedSiteQuality.score}/100`);
          console.log(`  - Accelerator: ${scorecard.acceleratorQuality.score}/100`);
          console.log(`  - Refinement:  ${scorecard.aiRefinementQuality.score}/100`);
          process.exit(0);
        }

        if (command === "validate:matrix" || command === "validate:dashboard") {
          const archetypes = ArchetypeRegistry.getAllArchetypes();
          const scorecards = archetypes.map((a: any) => {
            LifecycleRunner.runCompleteLifecycle(a);
            const smoke = SmokeRunner.verifyBuildAndSmoke(a);
            return ScorecardAggregator.calculate(a, smoke);
          });
          const summary = DashboardAggregator.aggregate(scorecards);
          console.log(DashboardReporter.formatCliReport(summary));
          const outIdx = args.indexOf("--out");
          if (outIdx !== -1 && args[outIdx + 1]) {
            DashboardReporter.exportSummaryJson(summary, args[outIdx + 1]);
            console.log(`\nExported dashboard summary to ${args[outIdx + 1]}`);
          }
          process.exit(0);
        }
      })
      .catch((err) => {
        console.error("Validation error:", err.message);
        process.exit(1);
      });
    return;
  }

  console.error(`Unknown command '${command}'.`);
  printUsage();
  process.exit(1);
}

main();

