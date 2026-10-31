import type { RadiusSystem, ShadowSystem, VisualDirection } from "@sitespec/design-blueprint";

export class ShapeElevationEngine {
  generateRadius(direction: VisualDirection): RadiusSystem {
    if (direction.style === "warm-approachable") {
      return {
        scale: {
          none: "0px",
          sm: "6px",
          md: "12px",
          lg: "20px",
          full: "9999px",
        },
      };
    } else if (direction.style === "modern-minimal" || direction.style === "bold-expressive") {
      return {
        scale: {
          none: "0px",
          sm: "4px",
          md: "8px",
          lg: "16px",
          full: "9999px",
        },
      };
    }

    // Default corporate / legal / precision
    return {
      scale: {
        none: "0px",
        sm: "2px",
        md: "4px",
        lg: "8px",
        full: "9999px",
      },
    };
  }

  generateShadows(direction: VisualDirection): ShadowSystem {
    if (!direction.surfacePhilosophy.useElevation) {
      return {
        tiers: {
          none: { boxShadow: "none", elevationLevel: 0 },
          low: { boxShadow: "none", elevationLevel: 0 },
          medium: { boxShadow: "none", elevationLevel: 0 },
          high: { boxShadow: "none", elevationLevel: 0 },
        },
      };
    }

    return {
      tiers: {
        none: { boxShadow: "none", elevationLevel: 0 },
        low: { boxShadow: "0 1px 2px rgba(0,0,0,0.05)", elevationLevel: 1 },
        medium: { boxShadow: "0 4px 6px -1px rgba(0,0,0,0.08), 0 2px 4px -2px rgba(0,0,0,0.04)", elevationLevel: 2 },
        high: { boxShadow: "0 10px 15px -3px rgba(0,0,0,0.1), 0 4px 6px -4px rgba(0,0,0,0.05)", elevationLevel: 3 },
      },
    };
  }
}

