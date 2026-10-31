import type { SpacingSystem, VisualDirection } from "@sitespec/design-blueprint";

export class SpacingEngine {
  generateSpacing(direction: VisualDirection): SpacingSystem {
    const baseUnit = direction.visualRhythm.baselineGridUnit || 8;

    return {
      baseUnit,
      scale: {
        xxs: `${baseUnit * 0.5}px`, // 4px
        xs: `${baseUnit}px`,        // 8px
        sm: `${baseUnit * 1.5}px`,  // 12px
        md: `${baseUnit * 2}px`,    // 16px
        lg: `${baseUnit * 3}px`,    // 24px
        xl: `${baseUnit * 4}px`,    // 32px
        xxl: `${baseUnit * 6}px`,   // 48px
        xxxl: `${baseUnit * 8}px`,  // 64px
      },
      containerConstraints: {
        narrow: "768px",
        standard: "1200px",
        wide: "1440px",
      },
    };
  }
}

