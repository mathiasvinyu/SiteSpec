/**
 * Readers for a design system that accept the real SiteSpec shape and the legacy blueprint shape.
 * Nothing here supplies sample values: a document that defines nothing yields empty results.
 */
type Obj = Record<string, unknown>;
const obj = (v: unknown): Obj => (typeof v === "object" && v !== null && !Array.isArray(v) ? (v as Obj) : {});
const str = (v: unknown): string => (typeof v === "string" ? v : "");
const strs = (v: unknown): string[] => (Array.isArray(v) ? v.filter((x): x is string => typeof x === "string") : []);

export const isHexColor = (v: string): boolean => /^#[0-9a-fA-F]{3,8}$/.test(v);

/** Keeps a font name safe to place inside a CSS declaration. */
export const safeFontName = (v: string): string => v.replace(/[^A-Za-z0-9 ,\-]/g, "").trim();

export function readBrand(design: Obj): { personality: string[]; traits: Array<[string, string]> } {
  const brand = obj(design.brand);
  const personality = strs(brand.personality).length ? strs(brand.personality) : strs(design.brandPersonality).length ? strs(design.brandPersonality) : strs(design.personality);
  const traits = (["visualDensity", "surfaceStyle", "cornerStyle"] as const)
    .filter((k) => str(brand[k]))
    .map((k): [string, string] => [k.replace(/([A-Z])/g, " $1").toLowerCase(), str(brand[k])]);
  return { personality, traits };
}

export interface Swatch {
  name: string;
  hex: string;
}
export interface SwatchGroup {
  group: string;
  swatches: Swatch[];
}

/** A flat palette becomes one group; a palette of shade scales becomes one group per scale. */
export function readPalette(design: Obj): SwatchGroup[] {
  const palette = obj(obj(design.colors).palette);
  const flat: Swatch[] = [];
  const groups: SwatchGroup[] = [];
  for (const [name, value] of Object.entries(palette)) {
    if (typeof value === "string") {
      flat.push({ name, hex: value });
    } else {
      const swatches = Object.entries(obj(value))
        .filter(([, hex]) => typeof hex === "string")
        .map(([shade, hex]) => ({ name: shade, hex: hex as string }));
      if (swatches.length) groups.push({ group: name, swatches });
    }
  }
  return flat.length ? [{ group: "Palette", swatches: flat }, ...groups] : groups;
}

export interface FontFamily {
  role: string;
  name: string;
  stack: string;
}
export interface ScaleStep {
  label: string;
  size: string;
  weight: string;
  lineHeight: string;
  letterSpacing: string;
  family: string;
}

const humanise = (key: string): string => key.replace(/([a-z])([A-Z0-9])/g, "$1 $2").replace(/^./, (c) => c.toUpperCase());

export function readTypography(design: Obj): { families: FontFamily[]; scale: ScaleStep[]; legacy: boolean } {
  const typography = obj(design.typography);
  const families: FontFamily[] = Object.entries(obj(typography.fontFamilies)).map(([role, f]) => ({
    role,
    name: str(obj(f).name),
    stack: [str(obj(f).name), str(obj(f).fallbackStack)].filter(Boolean).join(", ")
  }));

  if (families.length > 0) {
    const heading = families.find((f) => f.role === "heading")?.stack ?? families[0].stack;
    const body = families.find((f) => f.role === "body")?.stack ?? families[0].stack;
    const scale = Object.entries(obj(typography.scale)).map(([key, step]) => {
      const s = obj(step);
      const isHeading = key === "display" || /^h[1-6]$/.test(key);
      return {
        label: humanise(key),
        size: str(s.fontSize),
        weight: String(s.fontWeight ?? ""),
        lineHeight: str(s.lineHeight),
        letterSpacing: str(s.letterSpacing),
        family: isHeading ? heading : body
      };
    });
    return { families, scale, legacy: false };
  }

  // Legacy blueprints name two fonts and no scale.
  const primary = str(typography.primaryFont);
  const headingFont = str(typography.headingFont);
  if (!primary && !headingFont) return { families: [], scale: [], legacy: false };
  const h = headingFont || primary;
  const b = primary || headingFont;
  return {
    families: [
      ...(headingFont ? [{ role: "heading", name: headingFont, stack: headingFont }] : []),
      ...(primary ? [{ role: "body", name: primary, stack: primary }] : [])
    ],
    scale: [
      { label: "Display 1", size: "48px", weight: "700", lineHeight: "", letterSpacing: "", family: h },
      { label: "Heading 1", size: "36px", weight: "700", lineHeight: "", letterSpacing: "", family: h },
      { label: "Heading 2", size: "28px", weight: "600", lineHeight: "", letterSpacing: "", family: h },
      { label: "Body Regular", size: "16px", weight: "400", lineHeight: "", letterSpacing: "", family: b },
      { label: "Caption / Meta", size: "12px", weight: "500", lineHeight: "", letterSpacing: "", family: b }
    ],
    legacy: true
  };
}

export interface SpacingToken {
  name: string;
  value: string;
  px: number;
}

const toPx = (value: string): number => {
  const n = parseFloat(value);
  if (Number.isNaN(n)) return 0;
  return value.trim().endsWith("rem") ? n * 16 : n;
};

export function readSpacing(design: Obj): { baseUnit: string; tokens: SpacingToken[] } {
  const spacing = obj(design.spacing);
  const tokens = Object.entries(obj(spacing.tokens))
    .filter(([, v]) => typeof v === "string")
    .map(([name, value]) => ({ name, value: value as string, px: toPx(value as string) }));
  return { baseUnit: str(spacing.baseUnit), tokens };
}

export interface ComponentUse {
  componentType: string;
  uses: number;
  pages: string[];
}

/** Which section components the pages actually use, counted from the specification. */
export function readComponentsInUse(spec: Obj): ComponentUse[] {
  const byType = new Map<string, { uses: number; pages: Set<string> }>();
  for (const page of Array.isArray(spec.pages) ? (spec.pages as Obj[]) : []) {
    for (const section of Array.isArray(page.sections) ? (page.sections as Obj[]) : []) {
      const type = str(obj(section).componentType) || str(obj(section).component);
      if (!type) continue;
      const entry = byType.get(type) ?? { uses: 0, pages: new Set<string>() };
      entry.uses += 1;
      entry.pages.add(str(page.title) || str(page.path) || str(page.id));
      byType.set(type, entry);
    }
  }
  return [...byType.entries()].map(([componentType, e]) => ({ componentType, uses: e.uses, pages: [...e.pages] })).sort((a, b) => b.uses - a.uses);
}
