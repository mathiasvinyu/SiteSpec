import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { AdapterCapabilityManifest, checkAdapterCompatibility } from "../../src/governance/capabilities.js";
import { validateSiteSpec } from "../../src/validator/index.js";

const EXAMPLE_PATH = path.resolve(process.cwd(), "src/templates/professional-services.sitespec.yaml");
const STACK_A_PATH = path.resolve(process.cwd(), "tests/fixtures/manifests/stack-astro-wp.json");
const STACK_B_PATH = path.resolve(process.cwd(), "tests/fixtures/manifests/stack-nextjs-sanity.json");

describe("Multi-Adapter Capability Pre-Flight Verification (User Story 3)", () => {
  it("verifies that the identical SiteSpec v1 document is 100% compatible with both Stack A (Astro+WP) and Stack B (Next.js+Sanity)", () => {
    const raw = fs.readFileSync(EXAMPLE_PATH, "utf8");
    const val = validateSiteSpec(raw);
    expect(val.valid).toBe(true);
    const doc = val.document!;

    const manifestA = JSON.parse(fs.readFileSync(STACK_A_PATH, "utf8")) as AdapterCapabilityManifest;
    const manifestB = JSON.parse(fs.readFileSync(STACK_B_PATH, "utf8")) as AdapterCapabilityManifest;

    const reportA = checkAdapterCompatibility(doc, manifestA);
    const reportB = checkAdapterCompatibility(doc, manifestB);

    expect(reportA.compatible).toBe(true);
    expect(reportA.unmetCapabilities).toEqual([]);

    expect(reportB.compatible).toBe(true);
    expect(reportB.unmetCapabilities).toEqual([]);
  });

  it("reports structured unmetCapabilities when an adapter lacks a required componentType, fieldType, or deployment capability", () => {
    const raw = fs.readFileSync(EXAMPLE_PATH, "utf8");
    const doc = validateSiteSpec(raw).document!;

    const restrictedManifest: AdapterCapabilityManifest = {
      adapterId: "minimal-static-adapter",
      role: "frontend",
      version: "1.0.0",
      supportedSpecVersionRange: "^1.0.0",
      supportedComponentTypes: ["hero-banner", "page-header"], // missing collection-grid, form-section, etc.
      supportedFieldTypes: ["shortText", "slug"], // missing repeater, locationPoint, etc.
      supportedRenderingModes: ["static"], // missing staticWithIncrementalRebuild
      supportedDeploymentCapabilities: ["staticPreRendering"] // missing formSubmissionHandler, etc.
    };

    const report = checkAdapterCompatibility(doc, restrictedManifest);
    expect(report.compatible).toBe(false);
    expect(report.unmetCapabilities.length).toBeGreaterThan(3);
    expect(report.unmetCapabilities.some((u) => u.requestedCapability === "componentType:collection-grid")).toBe(true);
    expect(report.unmetCapabilities.some((u) => u.requestedCapability === "fieldType:repeater")).toBe(true);
    expect(
      report.unmetCapabilities.some((u) => u.requestedCapability === "renderingMode:staticWithIncrementalRebuild")
    ).toBe(true);
  });
});

