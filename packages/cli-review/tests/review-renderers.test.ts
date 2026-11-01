import { describe, it, expect, beforeEach, afterEach } from "vitest";
import fs from "node:fs";
import path from "node:path";
import os from "node:os";
import yaml from "yaml";
import {
  renderBusinessReview,
  renderArchitectureReview,
  renderContentReview,
  renderDesignReview,
  renderSpecReview
} from "../src/index.js";

describe("Terminal Review Renderers (US4)", () => {
  let tmpDir: string;

  beforeEach(() => {
    tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), "review-test-"));
  });

  afterEach(() => {
    try {
      fs.rmSync(tmpDir, { recursive: true, force: true });
    } catch {}
  });

  it("should render architecture review formatted summary", () => {
    const archPath = path.join(tmpDir, "architecture-blueprint.yaml");
    fs.writeFileSync(
      archPath,
      yaml.stringify({
        siteIdentity: { name: "Summit Health" },
        pages: [
          { id: "page-home", title: "Home", route: "/", purpose: "landing" },
          { id: "page-about", title: "About Us", route: "/about", purpose: "company" }
        ],
        navigation: { primary: {} }
      })
    );

    const output = renderArchitectureReview(archPath);
    expect(output).toContain("Summit Health");
    expect(output).toContain("Home (route: /)");
    expect(output).toContain("About Us (route: /about)");
  });

  it("should render business profile summary", () => {
    const bizPath = path.join(tmpDir, "business-profile.yaml");
    fs.writeFileSync(
      bizPath,
      yaml.stringify({
        name: "Summit Health",
        industry: "Healthcare",
        targetAudiences: ["Patients", "Providers"]
      })
    );

    const output = renderBusinessReview(bizPath);
    expect(output).toContain("Summit Health");
    expect(output).toContain("Healthcare");
    expect(output).toContain("Patients, Providers");
  });
});

