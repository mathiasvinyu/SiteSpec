import type { SiteSpec } from '../types.js';

const SYSTEM_FONTS = new Set([
  'system-ui',
  'sans-serif',
  'serif',
  'monospace',
  'arial',
  'helvetica',
  'georgia',
  'times new roman',
  'verdana',
  'ui-sans-serif',
  'ui-serif',
  'ui-monospace'
]);

/**
 * Deterministically builds a Google Fonts stylesheet URL for declared webFont families.
 * Returns null if no external webFont families are declared.
 */
export function buildGoogleFontsUrl(spec: SiteSpec): string | null {
  const families = spec.designSystem?.typography?.fontFamilies;
  if (!families || typeof families !== 'object') return null;

  const seen = new Map<string, Set<number>>();
  for (const val of Object.values(families)) {
    if (!val || typeof val !== 'object' || !('name' in val)) continue;
    const rawName = String((val as any).name || '').trim();
    const source = String((val as any).source || 'webFont');
    if (!rawName || source === 'system' || SYSTEM_FONTS.has(rawName.toLowerCase())) continue;

    const weights = Array.isArray((val as any).weights) && (val as any).weights.length > 0
      ? (val as any).weights.map((w: unknown) => Number(w)).filter((w: number) => Number.isFinite(w) && w >= 100 && w <= 900)
      : [400, 500, 600, 700];

    const set = seen.get(rawName) ?? new Set<number>();
    weights.forEach((w: number) => set.add(w));
    seen.set(rawName, set);
  }

  if (seen.size === 0) return null;

  const params: string[] = [];
  for (const [name, weightSet] of seen.entries()) {
    const sorted = Array.from(weightSet).sort((a, b) => a - b);
    const encoded = encodeURIComponent(name).replace(/%20/g, '+');
    params.push(`family=${encoded}:wght@${sorted.join(';')}`);
  }
  return `https://fonts.googleapis.com/css2?${params.join('&')}&display=swap`;
}

export function resolveTokensToCss(spec: SiteSpec): string {
  const ds = spec.designSystem;
  if (!ds) {
    return `:root {\n  --color-bg-primary: #ffffff;\n  --color-text-primary: #0f172a;\n}\n`;
  }

  const lines: string[] = [':root {'];

  // Colors - semantic light (canonical + --color-bg-* aliases used across templates)
  const lightColors = ds.colors?.semantic?.light;
  if (lightColors) {
    for (const [key, val] of Object.entries(lightColors)) {
      if (typeof val === 'string') {
        const cssVar = `--color-${key.replace(/([A-Z])/g, '-$1').toLowerCase()}`;
        lines.push(`  ${cssVar}: ${val};`);
        if (key.startsWith('background')) {
          const shortSuffix = key.slice('background'.length).replace(/([A-Z])/g, '-$1').toLowerCase();
          lines.push(`  --color-bg${shortSuffix}: ${val};`);
        }
      }
    }
  }

  // Brand-derived atmospheric surface & lighting tokens (adapts to actionPrimary, zero hardcoded purple)
  lines.push('  /* Brand-Derived Surface & Atmospheric Tokens */');
  lines.push('  --surface-glass: color-mix(in srgb, var(--color-surface-card, #ffffff) 82%, transparent);');
  lines.push('  --surface-glass-border: color-mix(in srgb, var(--color-border-subtle, #e2e8f0) 80%, transparent);');
  lines.push('  --accent-soft: color-mix(in srgb, var(--color-action-primary, #1b6650) 11%, transparent);');
  lines.push('  --border-glow: color-mix(in srgb, var(--color-action-primary, #1b6650) 22%, transparent);');
  lines.push('  --ambient-gradient: radial-gradient(ellipse 85% 60% at 50% -10%, color-mix(in srgb, var(--color-action-primary, #1b6650) 10%, transparent) 0%, transparent 72%);');
  lines.push('  --shadow-sm: 0 1px 2px rgba(15, 23, 42, 0.05);');
  lines.push('  --shadow-md: 0 10px 25px -8px rgba(15, 23, 42, 0.08);');
  lines.push('  --shadow-elevated: 0 22px 44px -16px rgba(15, 23, 42, 0.12);');

  // Motion Tokens
  lines.push('  /* Motion Primitives */');
  const motion = (ds as any).effects?.motion;
  lines.push(`  --motion-duration-fast: ${motion?.durations?.fast || '150ms'};`);
  lines.push(`  --motion-duration-normal: ${motion?.durations?.normal || '250ms'};`);
  lines.push(`  --motion-duration-slow: ${motion?.durations?.slow || '400ms'};`);
  lines.push('  --motion-ease-default: cubic-bezier(0.16, 1, 0.3, 1);');
  lines.push('  --motion-ease-bounce: cubic-bezier(0.34, 1.56, 0.64, 1);');

  // Radii
  const radii = (ds as any).effects?.radii;
  if (radii) {
    for (const [key, val] of Object.entries(radii)) {
      if (typeof val === 'string') {
        lines.push(`  --radius-${key}: ${val};`);
      }
    }
  }

  // Brand direction tokens: visualDensity, surfaceStyle, cornerStyle
  const brand = (ds as any).brand || {};
  const density = brand.visualDensity || 'balanced';
  const surfaceStyle = brand.surfaceStyle || 'bordered';
  const cornerStyle = brand.cornerStyle || 'rounded';

  const densityPadY = density === 'spacious' ? 'clamp(4.5rem, 7vw, 6.5rem)' : density === 'compact' ? 'clamp(2.75rem, 4.5vw, 3.75rem)' : 'clamp(3.5rem, 6vw, 5.25rem)';
  const cardRadius = cornerStyle === 'sharp' ? '0px' : cornerStyle === 'pill' ? '22px' : 'var(--radius-lg, 12px)';
  const btnRadius = cornerStyle === 'sharp' ? '0px' : cornerStyle === 'pill' ? '9999px' : 'var(--radius-md, 8px)';
  const cardBg = surfaceStyle === 'glass' ? 'var(--surface-glass)' : 'var(--color-surface-card, #ffffff)';
  const cardBorder = surfaceStyle === 'flat' ? '1px solid transparent' : '1px solid var(--color-border-subtle, #e2e8f0)';
  const cardShadow =
    surfaceStyle === 'subtle-elevation'
      ? 'var(--shadow-md)'
      : surfaceStyle === 'glass'
        ? 'var(--shadow-elevated)'
        : surfaceStyle === 'flat'
          ? 'none'
          : 'var(--shadow-sm)';

  lines.push('  /* Brand Direction Tokens */');
  lines.push(`  --section-pad-y: ${densityPadY};`);
  lines.push(`  --card-radius: ${cardRadius};`);
  lines.push(`  --btn-radius: ${btnRadius};`);
  lines.push(`  --card-bg: ${cardBg};`);
  lines.push(`  --card-border: ${cardBorder};`);
  lines.push(`  --card-shadow: ${cardShadow};`);

  // Layout container width
  const maxContainerWidth = (ds as any).layout?.maxContainerWidth;
  lines.push(`  --container-max-width: ${typeof maxContainerWidth === 'string' && maxContainerWidth ? maxContainerWidth : '1240px'};`);

  // Typography font families
  if (ds.typography?.fontFamilies) {
    const ff = ds.typography.fontFamilies;
    for (const [key, val] of Object.entries(ff)) {
      if (val && typeof val === 'object' && 'name' in val) {
        const cssVar = `--font-${key.replace(/([A-Z])/g, '-$1').toLowerCase()}`;
        const fallback = (val as any).fallbackStack || 'sans-serif';
        lines.push(`  ${cssVar}: "${(val as any).name}", ${fallback};`);
      }
    }
  }

  // Typography scale
  const scale = (ds.typography as any)?.scale;
  if (scale && typeof scale === 'object') {
    lines.push('  /* Typography Scale */');
    const aliases: Record<string, string> = {
      h1: '--text-4xl',
      h2: '--text-3xl',
      h3: '--text-2xl',
      h4: '--text-xl',
      lead: '--text-lg',
      body: '--text-base',
      bodySmall: '--text-sm',
      caption: '--text-xs'
    };
    for (const [key, entry] of Object.entries(scale)) {
      if (entry && typeof entry === 'object' && typeof (entry as any).fontSize === 'string') {
        const cssKey = key.replace(/([A-Z])/g, '-$1').toLowerCase();
        lines.push(`  --text-${cssKey}: ${(entry as any).fontSize};`);
        if (aliases[key]) {
          lines.push(`  ${aliases[key]}: ${(entry as any).fontSize};`);
        }
      }
    }
  }

  // Spacing (both direct entries and nested spacing.tokens)
  if (ds.spacing) {
    lines.push('  /* Spacing Tokens */');
    const spacingTokens = (ds.spacing as any).tokens;
    const emitSpace = (k: string, v: unknown) => {
      if (typeof v === 'string' || typeof v === 'number') {
        const cssVar = `--space-${k.replace(/([A-Z])/g, '-$1').toLowerCase()}`;
        lines.push(`  ${cssVar}: ${typeof v === 'number' ? `${v}px` : v};`);
      }
    };
    for (const [key, val] of Object.entries(ds.spacing)) {
      if (key === 'tokens') continue;
      emitSpace(key, val);
    }
    if (spacingTokens && typeof spacingTokens === 'object') {
      for (const [key, val] of Object.entries(spacingTokens)) {
        emitSpace(key, val);
      }
    }
  }

  lines.push('}');

  // Dark Theme Tokens
  lines.push('');
  lines.push('[data-theme="dark"] {');
  lines.push('  --color-background-primary: #0b0f19;');
  lines.push('  --color-background-secondary: #111827;');
  lines.push('  --color-background-muted: #172033;');
  lines.push('  --color-bg-primary: #0b0f19;');
  lines.push('  --color-bg-secondary: #111827;');
  lines.push('  --color-bg-muted: #172033;');
  lines.push('  --color-text-primary: #f8fafc;');
  lines.push('  --color-text-secondary: #cbd5e1;');
  lines.push('  --color-text-muted: #94a3b8;');
  lines.push('  --color-surface-card: #131b2e;');
  lines.push('  --color-border-subtle: #1e293b;');
  lines.push('  --color-border-strong: #334155;');
  lines.push('  --surface-glass: rgba(17, 24, 39, 0.84);');
  lines.push('  --surface-glass-border: rgba(255, 255, 255, 0.1);');
  lines.push('  --accent-soft: color-mix(in srgb, var(--color-action-primary, #38bdf8) 18%, transparent);');
  lines.push('  --border-glow: color-mix(in srgb, var(--color-action-primary, #38bdf8) 28%, transparent);');
  lines.push('  --ambient-gradient: radial-gradient(ellipse 85% 60% at 50% -10%, color-mix(in srgb, var(--color-action-primary, #38bdf8) 20%, transparent) 0%, transparent 72%);');
  lines.push('  --shadow-sm: 0 1px 2px rgba(0, 0, 0, 0.3);');
  lines.push('  --shadow-md: 0 12px 28px -8px rgba(0, 0, 0, 0.45);');
  lines.push('  --shadow-elevated: 0 22px 44px -16px rgba(0, 0, 0, 0.6);');
  lines.push('}');

  return lines.join('\n') + '\n';
}
