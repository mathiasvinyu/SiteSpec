import { describe, it, expect, beforeEach, afterEach } from "vitest";
import fs from "node:fs";
import path from "node:path";
import { NodeMutator } from "../../src/studio/node-mutator.js";

describe("NodeMutator (AST-preserving YAML operations)", () => {
  const testDir = path.resolve(process.cwd(), "tmp/test-node-mutator");
  const specPath = path.join(testDir, "sitespec.yaml");

  const sampleYaml = `# Canonical Specification
site:
  id: site-test
  name: Test Visual Studio
pages:
  home:
    slug: /
    sections:
      # Main hero section
      - id: hero-1
        type: Hero
        variant: default
        content:
          headline: "Welcome to Our Platform"
          subheadline: "Autonomous development."
          cta:
            label: "Get Started"
            href: "/signup"
      # Feature grid section
      - id: features-1
        type: FeatureGrid
        variant: 3-column
        content:
          title: "Core Capabilities"
      # FAQ section
      - id: faq-1
        type: FAQ
        variant: accordion-clean
        content:
          title: "Frequently Asked Questions"
`;

  beforeEach(() => {
    fs.mkdirSync(testDir, { recursive: true });
    fs.writeFileSync(specPath, sampleYaml, "utf8");
  });

  afterEach(() => {
    if (fs.existsSync(testDir)) {
      fs.rmSync(testDir, { recursive: true, force: true });
    }
  });

  it("reads node data and produces inspector fields", () => {
    const mutator = new NodeMutator(testDir);
    const inspectorState = mutator.getNode({
      path: ["pages", "home", "sections", 0],
      id: "hero-1",
      type: "Hero",
      pageSlug: "home"
    });

    expect(inspectorState.title).toContain("Hero (hero-1)");
    expect(inspectorState.fields.length).toBeGreaterThan(0);

    const headlineField = inspectorState.fields.find(f => f.key === "content.headline");
    expect(headlineField).toBeDefined();
    expect(headlineField?.value).toBe("Welcome to Our Platform");

    const variantField = inspectorState.fields.find(f => f.isVariant);
    expect(variantField).toBeDefined();
    expect(variantField?.value).toBe("default");

    expect(inspectorState.canMoveUp).toBe(false);
    expect(inspectorState.canMoveDown).toBe(true);
  });

  it("atomically updates a property while preserving YAML comments", () => {
    const mutator = new NodeMutator(testDir);
    const result = mutator.updateNode(
      ["pages", "home", "sections", 0, "content", "headline"],
      "Next-Gen Visual SiteSpec Platform"
    );

    expect(result.success).toBe(true);

    const updatedContent = fs.readFileSync(specPath, "utf8");
    expect(updatedContent).toContain("Next-Gen Visual SiteSpec Platform");
    // Verify comments are preserved!
    expect(updatedContent).toContain("# Main hero section");
    expect(updatedContent).toContain("# Feature grid section");
  });

  it("reorders sections inside pages sequence", () => {
    const mutator = new NodeMutator(testDir);
    // Move hero-1 (index 0) down to index 1 (after features-1)
    const result = mutator.reorderNodes("home", 0, 1);
    expect(result.success).toBe(true);
    expect(result.newOrder).toEqual(["features-1", "hero-1", "faq-1"]);

    const updatedContent = fs.readFileSync(specPath, "utf8");
    // Check features comes before hero now
    const featureIdx = updatedContent.indexOf("id: features-1");
    const heroIdx = updatedContent.indexOf("id: hero-1");
    expect(featureIdx).toBeLessThan(heroIdx);
  });

  it("handles array-based pages and props objects as used in standard generated sites", () => {
    const arraySpec = `# Multi-page array spec
site:
  id: site-array
pages:
  - id: page-home
    slug: /
    sections:
      - id: sec-hero
        componentType: hero-banner
        props:
          headline: "Headless Enterprise"
          subheadline: "Robust architecture"
          primaryCta:
            label: "Explore Now"
            targetPageId: "page-about"
      - id: sec-features
        componentType: feature-grid
        props:
          title: "Top Tier Solutions"
`;
    fs.writeFileSync(specPath, arraySpec, "utf8");
    const mutator = new NodeMutator(testDir);

    // Retrieve via slug 'home' and block index 0
    const state = mutator.getNode({
      path: ["pages", "home", "sections", 0],
      id: "sec-hero",
      type: "hero-banner",
      pageSlug: "home"
    });

    expect(state.title).toContain("hero-banner (sec-hero)");
    const headlineField = state.fields.find(f => f.key === "props.headline");
    expect(headlineField).toBeDefined();
    expect(headlineField?.value).toBe("Headless Enterprise");

    const ctaLabelField = state.fields.find(f => f.key === "props.primaryCta.label");
    expect(ctaLabelField).toBeDefined();
    expect(ctaLabelField?.value).toBe("Explore Now");

    // Reorder sections for array pages
    const reorderResult = mutator.reorderNodes("home", 0, 1);
    expect(reorderResult.success).toBe(true);
    expect(reorderResult.newOrder).toEqual(["sec-features", "sec-hero"]);
  });
});
