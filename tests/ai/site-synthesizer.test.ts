import * as fs from "node:fs";
import * as os from "node:os";
import * as path from "node:path";
import YAML from "yaml";
import { afterEach, describe, expect, it } from "vitest";
import { synthesizeSiteFromClientContent } from "../../src/ai/site-synthesizer.js";
import { ClientContentRequiredError, upsertClientPageContent } from "../../src/studio/client-content.js";
import type { LlmProvider, LlmRequest } from "../../src/ai/llm-provider.js";

const tmpDirs: string[] = [];

function makeTempProject(): string {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "sitespec-synth-"));
  tmpDirs.push(dir);
  const specFile = path.join(dir, "sitespec.yaml");
  const starter = {
    version: "1.0",
    site: { name: "Northstar Logistics" },
    pages: [
      { id: "page-home", title: "Home", path: "/", isHome: true, sections: [] },
      { id: "page-services", title: "Services", path: "/services", sections: [] },
    ],
  };
  fs.writeFileSync(specFile, YAML.stringify(starter), "utf-8");
  return specFile;
}

afterEach(() => {
  while (tmpDirs.length) {
    fs.rmSync(tmpDirs.pop()!, { recursive: true, force: true });
  }
});

describe("site-synthesizer (client content -> complete site)", () => {
  it("refuses to synthesize when client content is missing", async () => {
    const specFile = makeTempProject();
    await expect(synthesizeSiteFromClientContent({ specFile })).rejects.toThrow(
      ClientContentRequiredError
    );
  });

  it("deterministically maps client-supplied Markdown content into canonical sections and writes sitespec.yaml", async () => {
    const specFile = makeTempProject();
    upsertClientPageContent(
      specFile,
      "page-home",
      `# Cold-Chain Freight Without Compromise
Northstar Logistics moves temperature-sensitive pharmaceuticals across 14 European hubs with 99.4% on-time arrival.

## Why Shippers Choose Us
- GDP Certified: Every trailer is continuously calibrated and audited.
- Live Telemetry: Real-time temperature and GPS feeds in your portal.
- Dedicated Lanes: Zero cross-docking on priority medical routes.

## Frequently Asked Questions
- Do you support -20C frozen cargo? Yes, our dual-zone fleet maintains -20C to +25C.
- How fast can we onboard? Standard lanes launch within 5 business days.`
    );
    upsertClientPageContent(
      specFile,
      "page-services",
      `# Refrigerated Freight Services
From clinical trials to commercial distribution, we tailor every route to your compliance requirements.

## Customs & Compliance
Our in-house brokerage team handles cross-border EU and UK paperwork before the truck departs.`
    );

    const result = await synthesizeSiteFromClientContent({ specFile, apply: true });
    expect(result.mode).toBe("deterministic");
    expect(result.readiness.allReady).toBe(true);
    expect(result.pages).toHaveLength(2);

    const home = result.pages[0];
    expect(home.sections.map((s) => s.componentType)).toEqual([
      "hero-banner",
      "feature-grid",
      "faq-accordion",
      "cta-banner",
    ]);
    expect(home.sections[0].props.headline).toBe("Cold-Chain Freight Without Compromise");

    const written = YAML.parse(fs.readFileSync(specFile, "utf-8"));
    expect(written.pages[0].sections).toHaveLength(4);
    expect(written.pages[1].sections.length).toBeGreaterThanOrEqual(2);
    expect(written.pages[0].seo.title).toBe("Northstar Logistics");
  });

  it("uses LLM provider when supplied and drops unsupported section types safely", async () => {
    const specFile = makeTempProject();
    upsertClientPageContent(
      specFile,
      "page-home",
      "Northstar Logistics delivers temperature-controlled freight across 14 European hubs with 99.4% on-time arrival."
    );
    upsertClientPageContent(
      specFile,
      "page-services",
      "Dedicated refrigerated lanes, customs brokerage, and real-time GPS telemetry for pharmaceutical shippers."
    );

    const fakeProvider: LlmProvider = {
      name: "fake",
      async complete(_req: LlmRequest) {
        return {
          text: JSON.stringify({
            seoTitle: "Northstar Logistics | Cold-Chain",
            seoDescription: "Temperature-controlled freight across 14 European hubs.",
            sections: [
              {
                componentType: "hero-banner",
                variant: "centered",
                props: { headline: "Cold-Chain Freight", subheadline: "99.4% on-time arrival." },
              },
              {
                componentType: "invented-widget",
                props: { foo: "bar" },
              },
            ],
          }),
          usage: { inputTokens: 100, outputTokens: 80 },
          model: "fake-model",
        };
      },
    };

    const result = await synthesizeSiteFromClientContent({
      specFile,
      provider: fakeProvider,
      apply: false,
    });
    expect(result.mode).toBe("llm");
    expect(result.pages[0].sections).toHaveLength(1);
    expect(result.pages[0].sections[0].componentType).toBe("hero-banner");
    expect(result.warnings.some((w) => w.includes("invented-widget"))).toBe(true);
  });
});
