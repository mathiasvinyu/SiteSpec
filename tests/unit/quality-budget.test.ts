import { describe, it, expect } from "vitest";
import { QualityAuditEngine } from "../../src/deployment/quality-audit-engine.js";
import { PreflightValidator } from "../../src/deployment/preflight-validator.js";
import { SecretBindingResolver } from "../../src/deployment/secret-binding-resolver.js";

describe("QualityAuditEngine & PreflightValidator", () => {
  it("passes when quality scores satisfy budget thresholds", () => {
    const engine = new QualityAuditEngine();
    const result = engine.audit(
      { performance: 98, accessibility: 100, bestPractices: 96, seo: 100 },
      { performance: 95, accessibility: 100, bestPractices: 95, seo: 100 }
    );

    expect(result.passed).toBe(true);
    expect(result.violations.length).toBe(0);
    expect(result.summary).toContain("Quality audit passed");
  });

  it("fails when an accessibility or performance regression occurs", () => {
    const engine = new QualityAuditEngine();
    const result = engine.audit(
      { performance: 88, accessibility: 92, bestPractices: 90, seo: 100 },
      { performance: 95, accessibility: 100, bestPractices: 95, seo: 100 }
    );

    expect(result.passed).toBe(false);
    expect(result.violations.length).toBe(3); // perf, a11y, bestPractices
    expect(result.violations.some((v) => v.category === "accessibility")).toBe(true);
  });

  it("validates preflight requirements", () => {
    const validator = new PreflightValidator();
    const profile = {
      id: "cf-test",
      provider: "cloudflare-pages" as const,
      environment: "production" as const,
      outputDir: "dist"
    };

    const checks = validator.validate(profile, true);
    expect(checks.every((c) => c.passed)).toBe(true);
  });

  it("resolves secret bindings safely", () => {
    const resolver = new SecretBindingResolver();
    const bindings = [
      { key: "API_KEY", source: "env" as const, required: true },
      { key: "MISSING_KEY", source: "env" as const, required: true }
    ];

    const result = resolver.resolve(bindings, { API_KEY: "secret123" });
    expect(result.resolved.API_KEY).toBe("secret123");
    expect(result.missing).toContain("MISSING_KEY");
  });
});

