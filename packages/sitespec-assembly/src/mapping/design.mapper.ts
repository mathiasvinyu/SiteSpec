import type { DesignSystemBlueprint } from '@sitespec/design-blueprint/schemas';
import type { ProvenanceTracker } from '../provenance/provenance-tracker.js';

export function mapDesignSystemBlueprint(blueprint: any, tracker?: ProvenanceTracker) {
  const blueprintId = blueprint.id || 'design-blueprint';
  if (tracker) {
    tracker.record('designSystem', 'design', blueprintId);
  }

  const tokens = blueprint.tokens || {};

  const colorHex = (c: any, defaultHex: string) => {
    if (!c) return defaultHex;
    return typeof c === 'string' ? c : (c.hex || defaultHex);
  };

  const palette = tokens.colors?.palette || {};
  const primaryHex = colorHex(palette.primary?.base, '#0D3328');
  const primaryContrastHex = colorHex(palette.primary?.contrastText, '#FFFFFF');
  const secondaryHex = colorHex(palette.secondary?.base, '#C97A10');
  const accentHex = colorHex(palette.accent?.base, '#248267');

  const semanticLight = {
    backgroundPrimary: colorHex(palette.neutral?.background, '#F8FAFC'),
    backgroundSecondary: '#EEF3F6',
    backgroundMuted: '#E3F5EE',
    backgroundInverse: '#071F18',
    surfaceCard: colorHex(palette.neutral?.surface, '#FFFFFF'),
    surfaceOverlay: '#0B1114',
    textPrimary: colorHex(palette.neutral?.textPrimary, '#0B1114'),
    textSecondary: colorHex(palette.neutral?.textSecondary, '#233038'),
    textMuted: '#4A5A65',
    textInverse: '#F8FAFC',
    textOnBrand: primaryContrastHex,
    actionPrimary: primaryHex,
    actionPrimaryHover: '#144D3C',
    actionSecondary: secondaryHex,
    linkDefault: primaryHex,
    focusRing: accentHex,
    borderSubtle: colorHex(palette.neutral?.border, '#D5DEE4'),
    borderStrong: '#7B8C98',
    statusSuccess: '#1B6650',
    statusWarning: '#C97A10',
    statusError: '#B42318',
    statusInfo: '#1D4ED8',
  };

  const typographyFamilies = tokens.typography?.fontFamilies || {};
  const fontFamilies = {
    heading: {
      name: typographyFamilies.heading?.suggestedFamily || typographyFamilies.display?.name || 'Plus Jakarta Sans',
      fallbackStack: 'sans-serif' as const,
      source: 'webFont' as const,
      weights: [600, 700],
    },
    body: {
      name: typographyFamilies.body?.suggestedFamily || typographyFamilies.body?.name || 'Inter',
      fallbackStack: 'sans-serif' as const,
      source: 'webFont' as const,
      weights: [400, 500],
    },
    mono: {
      name: typographyFamilies.accent?.suggestedFamily || typographyFamilies.mono?.name || 'JetBrains Mono',
      fallbackStack: 'monospace' as const,
      source: 'webFont' as const,
      weights: [400],
    },
  };

  const scale = {
    displayHero: { fontSize: "3.75rem", lineHeight: "1.08", letterSpacing: "-0.03em", fontWeight: 700 },
    displaySection: { fontSize: "2.75rem", lineHeight: "1.15", letterSpacing: "-0.025em", fontWeight: 700 },
    heading1: { fontSize: "2.125rem", lineHeight: "1.2", letterSpacing: "-0.02em", fontWeight: 600 },
    heading2: { fontSize: "1.5rem", lineHeight: "1.25", letterSpacing: "-0.015em", fontWeight: 600 },
    heading3: { fontSize: "1.25rem", lineHeight: "1.3", letterSpacing: "-0.01em", fontWeight: 600 },
    bodyLead: { fontSize: "1.125rem", lineHeight: "1.6", letterSpacing: "0em", fontWeight: 400 },
    bodyRegular: { fontSize: "1rem", lineHeight: "1.55", letterSpacing: "0em", fontWeight: 400 },
    bodySmall: { fontSize: "0.875rem", lineHeight: "1.5", letterSpacing: "0.005em", fontWeight: 400 },
    caption: { fontSize: "0.75rem", lineHeight: "1.4", letterSpacing: "0.01em", fontWeight: 500 }
  };

  const spacing = {
    baseUnit: "4px",
    tokens: {
      "0": "0px",
      "1": "4px",
      "2": "8px",
      "3": "12px",
      "4": "16px",
      "6": "24px",
      "8": "32px",
      "12": "48px",
      "16": "64px",
      "24": "96px",
      "32": "128px"
    }
  };

  const layout = {
    maxContainerWidth: "1280px",
    columns: 12,
    gutter: "24px",
    breakpoints: {
      sm: 640,
      md: 768,
      lg: 1024,
      xl: 1280,
      "2xl": 1536
    }
  };

  const effects = {
    radii: {
      none: "0px",
      sm: "4px",
      md: "8px",
      lg: "16px",
      pill: "9999px"
    },
    elevation: {
      none: { offsetY: "0px", blur: "0px", spread: "0px", color: "#0B1114", opacity: 0 },
      sm: { offsetY: "1px", blur: "3px", spread: "0px", color: "#0B1114", opacity: 0.08 },
      md: { offsetY: "6px", blur: "16px", spread: "0px", color: "#0B1114", opacity: 0.10 },
      lg: { offsetY: "16px", blur: "32px", spread: "0px", color: "#0B1114", opacity: 0.12 }
    },
    motion: {
      durations: {
        fast: "150ms",
        normal: "250ms",
        slow: "450ms"
      },
      easingProfile: "standard" as const,
      respectReducedMotion: true as const
    }
  };

  return {
    brand: {
      personality: blueprint.brandPersonality?.primaryTraits?.length
        ? blueprint.brandPersonality.primaryTraits
        : ['authoritative', 'precision-engineered'],
      visualDensity: (blueprint.visualDirection?.density === 'compact' ? 'compact' : 'spacious') as any,
      surfaceStyle: 'bordered' as const,
      cornerStyle: 'rounded' as const,
    },
    colors: {
      contrastTarget: 'WCAG-AA' as const,
      palette: {
        brand: {
          primary: primaryHex,
          secondary: secondaryHex,
          accent: accentHex,
        },
      },
      semantic: {
        light: semanticLight,
      },
    },
    typography: {
      fontFamilies,
      scale,
    },
    spacing,
    layout,
    effects,
  };
}
