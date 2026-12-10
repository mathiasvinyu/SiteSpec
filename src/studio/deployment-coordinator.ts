import fs from "node:fs";
import path from "node:path";
import YAML from "yaml";
import { generateAstroSite } from "@sitespec/astro-generator";
import { parseSiteSpec } from "../canonical/serializer.js";
import { evaluateGenerationGate } from "../cli/generation-gate.js";
import { validateSiteSpec } from "../validator/index.js";
import { getContrastRatio } from "../validator/wcag-contrast.js";
import {
  PreflightAuditReport,
  AuditCheckItem,
  DeploymentRecord,
  EdgeProvider,
  DeploymentTriggerRequest,
  DeploymentTriggerResponse
} from "./types.js";

/**
 * Prepares release bundles and edge provider configs from a validated SiteSpec.
 * Preflight uses the real SiteSpec validator, WCAG contrast checker, and generation gate.
 * Packaging generates the real Astro project via generateAstroSite and reports truthful
 * local "prepared" status (never claiming a remote deployment is "live" without pushing).
 */
export class StudioDeploymentCoordinator {
  private workspaceDir: string;
  private specPath: string;
  private historyFile: string;

  constructor(workspaceDir: string) {
    this.workspaceDir = path.resolve(workspaceDir);
    this.specPath = path.join(this.workspaceDir, "sitespec.yaml");
    this.historyFile = path.join(this.workspaceDir, ".sitespec", "deployments.json");
  }

  /**
   * Performs real pre-flight validation, WCAG AA contrast, SEO metadata, and release-gate checks.
   */
  public runPreflightAudit(): PreflightAuditReport {
    const checks: AuditCheckItem[] = [];

    if (!fs.existsSync(this.specPath)) {
      return {
        passed: false,
        canDeploy: false,
        totalChecks: 1,
        passedChecks: 0,
        failedChecks: 1,
        wcagContrastRatio: 1.0,
        checks: [
          {
            id: "spec-exists",
            name: "Specification File Existence",
            category: "syntax",
            passed: false,
            details: "sitespec.yaml not found in workspace",
            remediation: "Initialize a valid sitespec.yaml before preparing a release."
          }
        ],
        timestamp: new Date().toISOString()
      };
    }

    const raw = fs.readFileSync(this.specPath, "utf8");
    let spec: Record<string, any> = {};
    try {
      spec = (YAML.parse(raw) as Record<string, any>) ?? {};
    } catch {
      spec = {};
    }

    const validation = validateSiteSpec(raw, { verifyContentHash: true });
    const gate = evaluateGenerationGate(raw, { draft: false });

    // 1. Accessibility: WCAG AA Color Contrast Audit (reads canonical SiteSpec v1 colors first, then legacy fallback)
    const canonicalLight = spec.designSystem?.colors?.semantic?.light;
    const legacyColors = spec.design?.tokens?.colors;
    const bg = canonicalLight?.backgroundPrimary || legacyColors?.bgPrimary || "#ffffff";
    const text = canonicalLight?.textPrimary || legacyColors?.textPrimary || "#111827";
    const contrastRatio = getContrastRatio(String(text), String(bg)) ?? 1.0;
    const wcagErrors = validation.errors.filter((e) => e.code === "VAL-CON-005");
    const contrastPassed = contrastRatio >= 4.5 && wcagErrors.length === 0;

    checks.push({
      id: "wcag-contrast",
      name: "WCAG AA Contrast Ratio",
      category: "accessibility",
      passed: contrastPassed,
      score: contrastRatio,
      details: contrastPassed
        ? `Text (${text}) on Background (${bg}) contrast ratio is ${contrastRatio.toFixed(2)}:1 (meets 4.5:1 WCAG AA minimum)`
        : wcagErrors.length > 0
          ? wcagErrors[0].message
          : `Contrast ratio is ${contrastRatio.toFixed(2)}:1 (fails WCAG AA 4.5:1 requirement)`,
      remediation: contrastPassed ? undefined : "Adjust semantic color tokens in Design System settings to meet 4.5:1 contrast."
    });

    // 2. SEO & Meta Completeness
    let seoPassed = true;
    let seoDetails = "All pages have titles and SEO metadata.";
    const pages = Array.isArray(spec.pages)
      ? spec.pages
      : spec.pages && typeof spec.pages === "object"
        ? Object.values(spec.pages)
        : [];
    if (pages.length === 0) {
      seoPassed = false;
      seoDetails = "No pages defined in sitespec.yaml.";
    } else {
      const missingTitles = (pages as any[]).filter((p) => !p?.title && !p?.seo?.title);
      if (missingTitles.length > 0) {
        seoPassed = false;
        seoDetails = `${missingTitles.length} page(s) missing title or SEO title metadata.`;
      }
    }

    checks.push({
      id: "seo-completeness",
      name: "SEO Meta Completeness",
      category: "seo",
      passed: seoPassed,
      details: seoDetails,
      remediation: seoPassed ? undefined : "Provide title and SEO metadata for every page."
    });

    // 3. Canonical Schema & Integrity Validity (real validateSiteSpec)
    const schemaErrors = validation.errors.filter((e) => e.code !== "VAL-CON-005");
    const schemaPassed = schemaErrors.length === 0;
    checks.push({
      id: "schema-validity",
      name: "Canonical Schema & Hash Validity",
      category: "syntax",
      passed: schemaPassed,
      details: schemaPassed
        ? "Specification passed syntactic, referential, consistency, and content-hash validation."
        : `${schemaErrors.length} validation error(s): ${schemaErrors[0].message}`,
      remediation: schemaPassed ? undefined : "Fix all specification validation errors before building a release."
    });

    // 4. Governance Release Gate (approval, content hash, zero TODO placeholders)
    const gatePassed = gate.ok;
    checks.push({
      id: "release-gate",
      name: "Approval & Release Gate",
      category: "governance",
      passed: gatePassed,
      details: gatePassed
        ? "Specification is approved, hash-verified, and free of unresolved TODO placeholders."
        : gate.blockers.join(" "),
      remediation: gatePassed ? undefined : "Complete open stages and record sign-off in the Project tab before preparing a production release."
    });

    const passedChecks = checks.filter((c) => c.passed).length;
    const failedChecks = checks.length - passedChecks;
    const canDeploy = failedChecks === 0;

    return {
      passed: canDeploy,
      canDeploy,
      totalChecks: checks.length,
      passedChecks,
      failedChecks,
      wcagContrastRatio: Number(contrastRatio.toFixed(2)),
      checks,
      timestamp: new Date().toISOString()
    };
  }

  /**
   * Validates the specification, generates the real Astro site bundle, emits edge provider config files,
   * and records the prepared local release bundle (never faking a remote "live" deployment).
   */
  public async triggerDeployment(req: DeploymentTriggerRequest): Promise<DeploymentTriggerResponse> {
    const provider: EdgeProvider = req.provider || "cloudflare";
    const draft = req.draft === true;

    if (!fs.existsSync(this.specPath)) {
      const error = "sitespec.yaml not found in workspace.";
      return {
        success: false,
        deployment: {
          id: "dep_failed_" + Date.now(),
          provider,
          status: "failed",
          timestamp: new Date().toISOString(),
          durationMs: 0,
          buildLogs: [error],
          error
        },
        error
      };
    }

    const raw = fs.readFileSync(this.specPath, "utf8");
    const preflight = this.runPreflightAudit();
    const gate = evaluateGenerationGate(raw, { draft });

    const blocked = draft ? !gate.ok : !preflight.canDeploy || !gate.ok;
    if (blocked) {
      const reasons = draft
        ? gate.blockers
        : [
            ...preflight.checks.filter((c) => !c.passed).map((c) => `${c.name}: ${c.details}`),
            ...gate.blockers.filter((b) => !preflight.checks.some((c) => !c.passed && c.details.includes(b)))
          ];
      const error = reasons.length > 0 ? reasons.join(" | ") : "Pre-flight release gate failed.";
      return {
        success: false,
        deployment: {
          id: "dep_failed_" + Date.now(),
          provider,
          status: "failed",
          draft,
          timestamp: new Date().toISOString(),
          durationMs: 0,
          buildLogs: ["Release blocked by pre-flight quality & governance gate:", ...reasons.map((r) => `  - ${r}`)],
          error
        },
        error
      };
    }

    const startTime = Date.now();
    const buildLogs: string[] = [];
    const domain = req.customDomain?.trim() || undefined;
    const distDir = path.join(this.workspaceDir, "dist");

    buildLogs.push(
      draft
        ? `Preparing DRAFT release bundle for target: ${provider}`
        : `Preparing approved release bundle for target: ${provider}`
    );

    const parsedSpec = parseSiteSpec(raw) as any;
    buildLogs.push(`Generating Astro site into ${distDir}...`);
    const compileResult = await generateAstroSite(parsedSpec, {
      outDir: distDir,
      mode: "sync"
    });

    if (!compileResult.success) {
      const diagMsgs = compileResult.diagnostics.map((d) => d.message);
      const error = diagMsgs[0] || "Astro site generation failed.";
      return {
        success: false,
        deployment: {
          id: "dep_failed_" + Date.now(),
          provider,
          status: "failed",
          draft,
          timestamp: new Date().toISOString(),
          durationMs: Date.now() - startTime,
          buildLogs: [...buildLogs, ...diagMsgs.map((m) => `✗ ${m}`)],
          error
        },
        error
      };
    }

    buildLogs.push(`✓ Generated ${compileResult.filesWritten.length} Astro project file(s) in dist/.`);
    buildLogs.push(`Emitting edge provider configuration files...`);
    this.generateEdgeConfig(provider, domain || "", buildLogs);

    const deployCommand = this.getDeployCommand(provider);
    buildLogs.push(`✓ Local release bundle is prepared (not yet pushed to remote hosting).`);
    buildLogs.push(`Next step to publish: ${deployCommand}`);

    const durationMs = Date.now() - startTime;
    const deploymentRecord: DeploymentRecord = {
      id: "dep_" + Date.now(),
      provider,
      status: "prepared",
      outputDir: distDir,
      filesGenerated: compileResult.filesWritten.length,
      deployCommand,
      draft,
      gitCommit: this.getGitCommitHash(),
      timestamp: new Date().toISOString(),
      durationMs,
      buildLogs
    };

    this.saveDeploymentRecord(deploymentRecord);

    return {
      success: true,
      deployment: deploymentRecord
    };
  }

  /**
   * Emits provider-specific configuration files.
   */
  public generateEdgeConfig(provider: EdgeProvider, _domain: string, logs: string[]): void {
    if (provider === "cloudflare") {
      const wranglerContent = `name = "sitespec-app"
compatibility_date = "2026-01-01"
pages_build_output_dir = "dist"
`;
      fs.writeFileSync(path.join(this.workspaceDir, "wrangler.toml"), wranglerContent, "utf8");

      const headersContent = `/*
  X-Frame-Options: SAMEORIGIN
  X-Content-Type-Options: nosniff
  Referrer-Policy: strict-origin-when-cross-origin
  Permissions-Policy: geolocation=(), microphone=()
`;
      fs.writeFileSync(path.join(this.workspaceDir, "_headers"), headersContent, "utf8");
      fs.writeFileSync(path.join(this.workspaceDir, "_redirects"), "# SiteSpec Redirects\n", "utf8");
      logs.push("✓ Emitted wrangler.toml, _headers, and _redirects");
    } else if (provider === "vercel") {
      const vercelJson = {
        framework: "astro",
        cleanUrls: true,
        headers: [
          {
            source: "/(.*)",
            headers: [
              { key: "X-Frame-Options", value: "SAMEORIGIN" },
              { key: "X-Content-Type-Options", value: "nosniff" }
            ]
          }
        ]
      };
      fs.writeFileSync(path.join(this.workspaceDir, "vercel.json"), JSON.stringify(vercelJson, null, 2), "utf8");
      logs.push("✓ Emitted vercel.json with security headers");
    } else if (provider === "netlify") {
      const netlifyToml = `[build]
  publish = "dist"
  command = "pnpm build"

[[headers]]
  for = "/*"
  [headers.values]
    X-Frame-Options = "SAMEORIGIN"
    X-Content-Type-Options = "nosniff"
`;
      fs.writeFileSync(path.join(this.workspaceDir, "netlify.toml"), netlifyToml, "utf8");
      logs.push("✓ Emitted netlify.toml with edge headers");
    } else {
      logs.push("✓ Prepared standalone static distribution bundle in dist/");
    }
  }

  public getDeployCommand(provider: EdgeProvider): string {
    switch (provider) {
      case "cloudflare":
        return "cd dist && pnpm install && pnpm build && npx wrangler pages deploy dist";
      case "vercel":
        return "cd dist && npx vercel --prod";
      case "netlify":
        return "cd dist && pnpm install && pnpm build && npx netlify deploy --prod --dir=dist";
      default:
        return "cd dist && pnpm install && pnpm build";
    }
  }

  public getDeploymentHistory(): DeploymentRecord[] {
    if (!fs.existsSync(this.historyFile)) return [];
    try {
      const raw = fs.readFileSync(this.historyFile, "utf8");
      const list = JSON.parse(raw);
      return Array.isArray(list) ? list : [];
    } catch {
      return [];
    }
  }

  private saveDeploymentRecord(rec: DeploymentRecord): void {
    const history = this.getDeploymentHistory();
    history.unshift(rec);
    const capped = history.slice(0, 30);
    const dir = path.dirname(this.historyFile);
    fs.mkdirSync(dir, { recursive: true });
    fs.writeFileSync(this.historyFile, JSON.stringify(capped, null, 2), "utf8");
  }

  private getGitCommitHash(): string {
    try {
      const gitHeadPath = path.join(this.workspaceDir, ".git", "HEAD");
      if (fs.existsSync(gitHeadPath)) {
        const head = fs.readFileSync(gitHeadPath, "utf8").trim();
        if (head.startsWith("ref: ")) {
          const refPath = path.join(this.workspaceDir, ".git", head.substring(5));
          if (fs.existsSync(refPath)) {
            return fs.readFileSync(refPath, "utf8").trim().substring(0, 7);
          }
        }
        return head.substring(0, 7);
      }
    } catch {
      // fallback
    }
    return "local-" + Math.floor(Date.now() / 1000).toString(16);
  }
}
