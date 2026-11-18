import type { SiteSpec } from '../types.js';

export function resolveTokensToCss(spec: SiteSpec): string {
  const ds = spec.designSystem;
  if (!ds) {
    return `:root {\n  --color-bg-primary: #ffffff;\n  --color-text-primary: #0f172a;\n}\n`;
  }

  const lines: string[] = [':root {'];

  // Colors - semantic light
  const lightColors = ds.colors?.semantic?.light;
  if (lightColors) {
    for (const [key, val] of Object.entries(lightColors)) {
      if (typeof val === 'string') {
        const cssVar = `--color-${key.replace(/([A-Z])/g, '-$1').toLowerCase()}`;
        lines.push(`  ${cssVar}: ${val};`);
      }
    }
  }

  // Atmospheric surface & lighting tokens (Default Light)
  lines.push('  /* Atmospheric & Surface Tokens */');
  lines.push('  --surface-glass: rgba(255, 255, 255, 0.75);');
  lines.push('  --surface-glass-border: rgba(255, 255, 255, 0.4);');
  lines.push('  --border-glow: rgba(79, 70, 229, 0.15);');
  lines.push('  --ambient-gradient: radial-gradient(circle at 50% 0%, rgba(79, 70, 229, 0.08) 0%, rgba(255, 255, 255, 0) 70%);');
  lines.push('  --shadow-elevated: 0 20px 40px -15px rgba(0, 0, 0, 0.08);');

  // Motion Tokens
  lines.push('  /* Motion Primitives */');
  const motion = (ds as any).effects?.motion;
  lines.push(`  --motion-duration-fast: ${motion?.durations?.fast || '150ms'};`);
  lines.push(`  --motion-duration-normal: ${motion?.durations?.normal || '250ms'};`);
  lines.push(`  --motion-duration-slow: ${motion?.durations?.slow || '400ms'};`);
  lines.push(`  --motion-ease-default: cubic-bezier(0.16, 1, 0.3, 1);`);
  lines.push(`  --motion-ease-bounce: cubic-bezier(0.34, 1.56, 0.64, 1);`);

  // Radii
  const radii = (ds as any).effects?.radii;
  if (radii) {
    for (const [key, val] of Object.entries(radii)) {
      if (typeof val === 'string') {
        lines.push(`  --radius-${key}: ${val};`);
      }
    }
  }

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

  // Spacing
  if (ds.spacing) {
    for (const [key, val] of Object.entries(ds.spacing)) {
      if (typeof val === 'string' || typeof val === 'number') {
        const cssVar = `--space-${key.replace(/([A-Z])/g, '-$1').toLowerCase()}`;
        lines.push(`  ${cssVar}: ${typeof val === 'number' ? `${val}px` : val};`);
      }
    }
  }

  lines.push('}');

  // Dark Theme Tokens
  lines.push('');
  lines.push('[data-theme="dark"] {');
  lines.push('  --color-bg-primary: #0b0f19;');
  lines.push('  --color-bg-secondary: #111827;');
  lines.push('  --color-text-primary: #f8fafc;');
  lines.push('  --color-text-secondary: #94a3b8;');
  lines.push('  --color-text-muted: #64748b;');
  lines.push('  --color-surface-card: #131b2e;');
  lines.push('  --color-border-subtle: #1e293b;');
  lines.push('  --color-border-strong: #334155;');
  lines.push('  --surface-glass: rgba(17, 24, 39, 0.8);');
  lines.push('  --surface-glass-border: rgba(255, 255, 255, 0.08);');
  lines.push('  --border-glow: rgba(99, 102, 241, 0.25);');
  lines.push('  --ambient-gradient: radial-gradient(circle at 50% 0%, rgba(99, 102, 241, 0.18) 0%, rgba(11, 15, 25, 0) 70%);');
  lines.push('  --shadow-elevated: 0 20px 40px -15px rgba(0, 0, 0, 0.5);');
  lines.push('}');

  return lines.join('\n') + '\n';
}
