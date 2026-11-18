import { describe, it, expect, afterEach } from "vitest";
import fs from "node:fs";
import path from "node:path";
import { generateAstroSite } from "../../packages/astro-generator/src/generator.js";
import { generateSiteSpecFromDiscovery } from "../../src/studio/discovery-engine.js";

describe("Global Design System Notifications & Toasts", () => {
  const testOutDir = path.resolve(process.cwd(), "tmp/test-toast-generator-output");

  afterEach(() => {
    if (fs.existsSync(testOutDir)) {
      fs.rmSync(testOutDir, { recursive: true, force: true });
    }
  });

  it("generates ToastContainer and injects it into all base layouts with browser dialog overrides", async () => {
    const spec = generateSiteSpecFromDiscovery({
      businessName: "Acme Cyber Corp",
      archetype: "saas",
      colorTheme: "navy-corporate"
    });

    const result = await generateAstroSite(spec, {
      outDir: testOutDir,
      mode: "sync"
    });

    expect(result.success).toBe(true);

    // 1. ToastContainer component emitted in project
    const toastCompPath = path.join(testOutDir, "src/components/ui/ToastContainer.astro");
    expect(fs.existsSync(toastCompPath)).toBe(true);
    const toastContent = fs.readFileSync(toastCompPath, "utf8");

    // Check design system integration
    expect(toastContent).toContain("sitespec-toast-root");
    expect(toastContent).toContain("sitespec-dialog-root");
    expect(toastContent).toContain("window.siteToast");
    expect(toastContent).toContain("window.siteDialog");
    expect(toastContent).toContain("window.alert = function");
    expect(toastContent).toContain("window.confirm = function");
    expect(toastContent).toContain("window.prompt = function");
    expect(toastContent).toContain("var(--surface-glass");
    expect(toastContent).toContain("var(--color-status-success");

    // 2. Verified layouts import and mount <ToastContainer />
    const defaultLayoutPath = path.join(testOutDir, "src/layouts/DefaultLayout.astro");
    const landingLayoutPath = path.join(testOutDir, "src/layouts/LandingLayout.astro");
    const contentLayoutPath = path.join(testOutDir, "src/layouts/ContentLayout.astro");

    expect(fs.existsSync(defaultLayoutPath)).toBe(true);
    expect(fs.existsSync(landingLayoutPath)).toBe(true);
    expect(fs.existsSync(contentLayoutPath)).toBe(true);

    const defaultLayout = fs.readFileSync(defaultLayoutPath, "utf8");
    const landingLayout = fs.readFileSync(landingLayoutPath, "utf8");
    const contentLayout = fs.readFileSync(contentLayoutPath, "utf8");

    expect(defaultLayout).toContain("import ToastContainer from '../components/ui/ToastContainer.astro';");
    expect(defaultLayout).toContain("<ToastContainer />");

    expect(landingLayout).toContain("import ToastContainer from '../components/ui/ToastContainer.astro';");
    expect(landingLayout).toContain("<ToastContainer />");

    expect(contentLayout).toContain("import ToastContainer from '../components/ui/ToastContainer.astro';");
    expect(contentLayout).toContain("<ToastContainer />");
  });
});
