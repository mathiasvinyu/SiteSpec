import type { PersonalityTrait, VisualStyle, LayoutDensity } from "@sitespec/design-blueprint";

export interface ArchetypeDesignProfile {
  primaryTraits: PersonalityTrait[];
  brandVoice: {
    adjectives: string[];
    toneDescription: string;
    targetAudienceResonance: string;
  };
  designPrinciples: Array<{
    title: string;
    statement: string;
    implication: string;
  }>;
  visualStyle: VisualStyle;
  layoutDensity: LayoutDensity;
  modularRatio: number;
  paletteTheme: {
    primaryHex: string;
    secondaryHex: string;
    accentHex: string;
    neutralBgHex: string;
    surfaceHex: string;
    textPrimaryHex: string;
  };
}

export const ARCHETYPE_DESIGN_MAP: Record<string, ArchetypeDesignProfile> = {
  legal: {
    primaryTraits: ["authoritative", "professional", "premium", "trusted"],
    brandVoice: {
      adjectives: ["Measured", "Dignified", "Analytical", "Reassuring"],
      toneDescription: "Uncompromising legal authority delivering strategic certainty.",
      targetAudienceResonance: "Instills immediate confidence in institutional, corporate, and private clients.",
    },
    designPrinciples: [
      {
        title: "Dignified Restraint",
        statement: "Aesthetics must convey gravitas without ostentation.",
        implication: "Generous margins, editorial typography, and high-contrast conservative palettes.",
      },
      {
        title: "Unquestioned Legibility",
        statement: "Statutory and practice content must be effortlessly legible.",
        implication: "Editorial serifs with clear hierarchy and robust body line height.",
      },
    ],
    visualStyle: "corporate-clean",
    layoutDensity: "comfortable",
    modularRatio: 1.25, // Major Third
    paletteTheme: {
      primaryHex: "#0a2540",
      secondaryHex: "#635bff",
      accentHex: "#00d4b2",
      neutralBgHex: "#f8fafc",
      surfaceHex: "#ffffff",
      textPrimaryHex: "#0f172a",
    },
  },
  accounting: {
    primaryTraits: ["trusted", "professional", "corporate", "authoritative"],
    brandVoice: {
      adjectives: ["Precise", "Methodical", "Transparent", "Dependable"],
      toneDescription: "Fiscal clarity and strategic diligence.",
      targetAudienceResonance: "Assures partners and business owners of compliance and stability.",
    },
    designPrinciples: [
      {
        title: "Mathematical Clarity",
        statement: "Data, metrics, and advisory steps must be crystal clear.",
        implication: "Clean geometric sans, structured tables, and disciplined spacing.",
      },
    ],
    visualStyle: "technical-precision",
    layoutDensity: "compact",
    modularRatio: 1.2, // Minor Third
    paletteTheme: {
      primaryHex: "#0f3a5d",
      secondaryHex: "#2b7a78",
      accentHex: "#17b978",
      neutralBgHex: "#f7f9fa",
      surfaceHex: "#ffffff",
      textPrimaryHex: "#1a202c",
    },
  },
  healthcare: {
    primaryTraits: ["friendly", "trusted", "accessible", "professional"],
    brandVoice: {
      adjectives: ["Empathetic", "Compassionate", "Clear", "Welcoming"],
      toneDescription: "Gentle clinical expertise focused on patient wellbeing.",
      targetAudienceResonance: "Relieves anxiety and encourages early consultation.",
    },
    designPrinciples: [
      {
        title: "Calming Simplicity",
        statement: "Every interface element should foster safety and ease.",
        implication: "Soft rounded corners, airy layouts, and soothing biological tones.",
      },
    ],
    visualStyle: "warm-approachable",
    layoutDensity: "spacious",
    modularRatio: 1.25,
    paletteTheme: {
      primaryHex: "#0e7490",
      secondaryHex: "#065f46",
      accentHex: "#0284c7",
      neutralBgHex: "#f0fdfa",
      surfaceHex: "#ffffff",
      textPrimaryHex: "#134e4a",
    },
  },
  saas: {
    primaryTraits: ["innovative", "modern", "bold", "professional"],
    brandVoice: {
      adjectives: ["Dynamic", "Forward-looking", "Empowering", "Direct"],
      toneDescription: "Cutting-edge software intelligence accelerating user workflows.",
      targetAudienceResonance: "Excites tech-forward leaders and operators seeking velocity.",
    },
    designPrinciples: [
      {
        title: "Velocity Through Clarity",
        statement: "Reduce cognitive friction through crisp information hierarchy.",
        implication: "Geometric sans, high contrast accents, and clean modular cards.",
      },
    ],
    visualStyle: "modern-minimal",
    layoutDensity: "comfortable",
    modularRatio: 1.333, // Perfect Fourth
    paletteTheme: {
      primaryHex: "#4f46e5",
      secondaryHex: "#7c3aed",
      accentHex: "#06b6d4",
      neutralBgHex: "#0f172a",
      surfaceHex: "#1e293b",
      textPrimaryHex: "#f8fafc",
    },
  },
  agency: {
    primaryTraits: ["innovative", "bold", "premium", "modern"],
    brandVoice: {
      adjectives: ["Expressive", "Original", "Audacious", "Insightful"],
      toneDescription: "Visionary creative strategy with distinctive artistic execution.",
      targetAudienceResonance: "Compels visionary brands desiring differentiation.",
    },
    designPrinciples: [
      {
        title: "Distinctive Expression",
        statement: "Aesthetics must break template fatigue.",
        implication: "Generous display typography, stark contrasts, and unconventional rhythm.",
      },
    ],
    visualStyle: "bold-expressive",
    layoutDensity: "spacious",
    modularRatio: 1.414, // Augmented Fourth
    paletteTheme: {
      primaryHex: "#18181b",
      secondaryHex: "#f43f5e",
      accentHex: "#e11d48",
      neutralBgHex: "#fafafa",
      surfaceHex: "#ffffff",
      textPrimaryHex: "#09090b",
    },
  },
};

