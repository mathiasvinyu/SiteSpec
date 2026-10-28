import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { computeContentHash } from "../../src/canonical/hash.js";
import { formatSiteSpec, parseSiteSpec } from "../../src/canonical/serializer.js";
import { SiteSpecV1 } from "../../src/types/sitespec.js";
import { validateSiteSpec } from "../../src/validator/index.js";

const EXAMPLE_PATH = path.resolve(process.cwd(), "examples/veridian-peak-advisory.sitespec.yaml");

describe("Canonical Serialization & SHA-256 Content Hashing (User Story 2)", () => {
  it("produces the exact same contentHash whether serialized as YAML or JSON or with reordered keys", () => {
    const rawYaml = fs.readFileSync(EXAMPLE_PATH, "utf8");
    const parsed = parseSiteSpec(rawYaml) as unknown as SiteSpecV1;

    const yamlFormatted = formatSiteSpec(parsed, "yaml");
    const jsonFormatted = formatSiteSpec(parsed, "json");

    const fromYaml = parseSiteSpec(yamlFormatted);
    const fromJson = parseSiteSpec(jsonFormatted);

    const hashA = computeContentHash(fromYaml);
    const hashB = computeContentHash(fromJson);

    expect(hashA).toMatch(/^sha256:[0-9a-f]{64}$/);
    expect(hashA).toBe(hashB);

    // Reorder top-level keys and verify hash invariance
    const reordered: Record<string, unknown> = {
      navigation: fromYaml.navigation,
      pages: fromYaml.pages,
      pageTemplates: fromYaml.pageTemplates,
      contentModel: fromYaml.contentModel,
      designSystem: fromYaml.designSystem,
      business: fromYaml.business,
      site: fromYaml.site,
      metadata: {
        ...(fromYaml.metadata as Record<string, unknown>),
        updatedAt: "2030-01-01T00:00:00Z" // volatile timestamp ignored
      },
      specVersion: fromYaml.specVersion,
      $schema: fromYaml.$schema,
      forms: fromYaml.forms,
      assets: fromYaml.assets,
      deploymentProfiles: fromYaml.deploymentProfiles,
      extensions: fromYaml.extensions
    };
    expect(computeContentHash(reordered)).toBe(hashA);
  });

  it("detects contentHash tampering when verifyContentHash: true is enabled", () => {
    const rawYaml = fs.readFileSync(EXAMPLE_PATH, "utf8");
    const parsed = parseSiteSpec(rawYaml);
    (parsed.metadata as Record<string, unknown>).contentHash =
      "sha256:0000000000000000000000000000000000000000000000000000000000000000";

    const res = validateSiteSpec(parsed, { verifyContentHash: true });
    expect(res.valid).toBe(false);
    expect(res.readyForGeneration).toBe(false);
    expect(res.errors.some((e) => e.path === "$.metadata.contentHash")).toBe(true);
  });
});

