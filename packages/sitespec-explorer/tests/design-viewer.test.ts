import { describe, it, expect } from "vitest";
import { renderPaletteViewer } from "../src/design/palette-viewer.js";
import { renderTypographyViewer } from "../src/design/typography-viewer.js";
import { renderBrandViewer } from "../src/design/brand-viewer.js";
import { VisualizationContext } from "@sitespec/visualization-core";

describe("Design System Viewer", () => {
  const dummyContext: VisualizationContext = {
    id: "design-test",
    blueprints: {
      designSystem: {
        brandPersonality: ["Sophisticated", "Trusted"],
        colors: {
          palette: {
            brandPrimary: "#0F2942",
            brandAccent: "#D4AF37"
          }
        },
        typography: {
          primaryFont: "Cinzel",
          headingFont: "Cinzel Decorative"
        }
      }
    },
    validationReport: {
      blueprintStatus: "review",
      overallValid: true,
      readyForGeneration: true,
      completeness: {
        businessProfile: { complete: true, score: 100, missing: [] },
        architecture: { complete: true, score: 100, missing: [] },
        contentModel: { complete: true, score: 100, missing: [] },
        designSystem: { complete: true, score: 100, missing: [] },
        siteSpec: { complete: false, score: 0, missing: [] }
      },
      diagnostics: []
    },
    activeView: "design-tokens"
  };

  it("renders color swatches and hex codes", () => {
    const html = renderPaletteViewer(dummyContext);
    expect(html).toContain("brandPrimary");
    expect(html).toContain("#0F2942");
    expect(html).toContain("#D4AF37");
  });

  it("renders typography preview scales", () => {
    const html = renderTypographyViewer(dummyContext);
    expect(html).toContain("The quick brown fox");
    expect(html).toContain("Display 1");
  });

  it("renders brand personality tags", () => {
    const html = renderBrandViewer(dummyContext);
    expect(html).toContain("Sophisticated");
    expect(html).toContain("Trusted");
  });
});

