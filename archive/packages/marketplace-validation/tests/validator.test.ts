import { describe, it, expect } from "vitest";
import { MarketplaceValidator } from "../src/index.js";

describe("@sitespec/marketplace-validation", () => {
  const validator = new MarketplaceValidator();

  it("passes validation for a clean, well-formed payload", () => {
    const report = validator.validate(
      {
        manifest: { name: "Dental Clinic" },
        contentModels: { doctor: { fields: ["name", "bio"] } }
      },
      {
        minSiteSpecVersion: "1.0.0",
        supportedGenerators: ["astro-generator"]
      }
    );

    expect(report.passed).toBe(true);
    expect(report.schemaValid).toBe(true);
    expect(report.governanceValid).toBe(true);
    expect(report.compatibilityValid).toBe(true);
    expect(report.score).toBe(100);
  });

  it("rejects malicious script injections under governance rules", () => {
    const report = validator.validate(
      {
        manifest: { name: "Injected Blueprint" },
        blueprints: { badCode: "<script>alert('xss')</script>" }
      },
      { minSiteSpecVersion: "1.0.0", supportedGenerators: ["astro-generator"] }
    );

    expect(report.passed).toBe(false);
    expect(report.governanceValid).toBe(false);
    expect(report.issues.some((i) => i.rule === "GOVERNANCE_CODE_INJECTION_PROHIBITED")).toBe(true);
  });

  it("detects incompatible engine version requirements", () => {
    const report = validator.validate(
      {
        manifest: { name: "Future Asset" },
        blueprints: { page: { layout: "grid" } }
      },
      { minSiteSpecVersion: "2.0.0", supportedGenerators: [] },
      "1.0.0"
    );

    expect(report.passed).toBe(false);
    expect(report.compatibilityValid).toBe(false);
  });
});

