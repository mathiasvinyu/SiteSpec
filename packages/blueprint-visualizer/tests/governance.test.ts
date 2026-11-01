import { describe, it, expect } from "vitest";
import { evaluateGovernanceValidation } from "../src/governance/validator.js";
import { signApprovalManifest } from "../src/governance/manifest-signer.js";

describe("Governance and Approval Workflow", () => {
  it("scores completeness and flags missing required blueprints", () => {
    const report = evaluateGovernanceValidation({});
    expect(report.blueprintStatus).toBe("draft");
    expect(report.readyForGeneration).toBe(false);
    expect(report.diagnostics.length).toBeGreaterThan(0);
    expect(report.diagnostics.some((d) => d.facet === "architecture")).toBe(true);
  });

  it("produces signed tamper-evident approval manifest", () => {
    const dummySpec = { specVersion: "1.0.0", site: { name: "Test" } };
    const manifest = signApprovalManifest(dummySpec, "Reviewer Alice", { "sitemap-verified": true });
    expect(manifest.manifestVersion).toBe("1.0.0");
    expect(manifest.approver).toBe("Reviewer Alice");
    expect(manifest.specHash).toMatch(/^[a-f0-9]{64}$/);
    expect(manifest.signedChecklist["sitemap-verified"]).toBe(true);
  });
});

