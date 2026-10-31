import { describe, it, expect } from "vitest";
import { BrandPersonalityEngine } from "../src/personality/brand-personality-engine.js";
import { VisualDirectionEngine } from "../src/direction/visual-direction-engine.js";
import { ColorStrategyEngine } from "../src/tokens/color-strategy-engine.js";
import { TypographyEngine } from "../src/tokens/typography-engine.js";
import { SpacingEngine } from "../src/tokens/spacing-engine.js";
import { ShapeElevationEngine } from "../src/tokens/shape-elevation-engine.js";
import { ComponentGuidanceEngine } from "../src/guidance/component-guidance-engine.js";
import { AccessibilityAnalyzer } from "../src/accessibility/contrast-analyzer.js";

describe("Design Strategy & Token Generation", () => {
  const personalityEngine = new BrandPersonalityEngine();
  const directionEngine = new VisualDirectionEngine();
  const colorEngine = new ColorStrategyEngine();
  const typographyEngine = new TypographyEngine();
  const spacingEngine = new SpacingEngine();
  const shapeElevationEngine = new ShapeElevationEngine();
  const guidanceEngine = new ComponentGuidanceEngine();
  const a11yAnalyzer = new AccessibilityAnalyzer();

  it("generates complete, compliant design tokens for Legal archetype", () => {
    const context = { businessCategory: "legal", targetAudience: "Corporate Enterprise" };
    const personality = personalityEngine.derivePersonality(context);
    const direction = directionEngine.deriveVisualDirection(context, personality);
    const colors = colorEngine.generatePalette(context, personality, direction);
    const typography = typographyEngine.generateTypography(context, personality, direction);
    const spacing = spacingEngine.generateSpacing(direction);
    const radius = shapeElevationEngine.generateRadius(direction);
    const shadows = shapeElevationEngine.generateShadows(direction);
    const guidance = guidanceEngine.generateGuidance(direction, {
      colors,
      typography,
      spacing,
      radius,
      shadows,
    });
    const a11y = a11yAnalyzer.analyzePalette(colors.palette);

    expect(direction.style).toBe("corporate-clean");
    expect(colors.palette.primary.base.hex).toBeDefined();
    expect(typography.fontFamilies.heading.category).toBe("editorial-serif");
    expect(spacing.baseUnit).toBe(8);
    expect(guidance.hero.family).toBe("hero");
    expect(a11y.overallCompliance).not.toBe("non-compliant");
  });
});

