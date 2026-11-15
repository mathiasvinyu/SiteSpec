import { describe, it, expect } from 'vitest';
import {
  calculateLuminance,
  getOptimalContrastTextColor,
  CMSThemeCompiler,
} from '../src/index.ts';

describe('CMSThemeCompiler and Contrast Utilities', () => {
  it('correctly calculates relative luminance', () => {
    expect(calculateLuminance('#000000')).toBeCloseTo(0, 2);
    expect(calculateLuminance('#ffffff')).toBeCloseTo(1, 2);
  });

  it('determines optimal high contrast text color (WCAG AA)', () => {
    // Dark emerald should yield white text
    expect(getOptimalContrastTextColor('#0f766e')).toBe('#ffffff');
    // Dark navy should yield white text
    expect(getOptimalContrastTextColor('#0f172a')).toBe('#ffffff');
    // Bright yellow should yield dark text
    expect(getOptimalContrastTextColor('#facc15')).toBe('#0f172a');
    // Pure white should yield dark text
    expect(getOptimalContrastTextColor('#ffffff')).toBe('#0f172a');
  });

  it('resolves tokens and identities from canonical SiteSpec', () => {
    const compiler = new CMSThemeCompiler();
    const spec = {
      site: {
        name: 'Veridian Peak',
      },
      designSystem: {
        colors: {
          semantic: {
            light: {
              actionPrimary: '#059669',
            },
            dark: {
              surfacePrimary: '#022c22',
            },
          },
        },
      },
    };

    const result = compiler.compile(spec, 'payload');
    expect(result.tokens.primary).toBe('#059669');
    expect(result.tokens.primaryContrastText).toBe('#ffffff');
    expect(result.identity.brandName).toBe('Veridian Peak');
    expect(result.identity.monogram).toBe('VP');
    expect(result.artifacts.some((a) => a.path.includes('custom.scss'))).toBe(true);
  });

  it('compiles multi-target themes for sanity and wordpress', () => {
    const compiler = new CMSThemeCompiler();
    const spec = { site: { name: 'Acme Corp' } };

    const sanityResult = compiler.compile(spec, 'sanity');
    expect(sanityResult.artifacts[0].path).toBe('sanity.theme.ts');

    const wpResult = compiler.compile(spec, 'wordpress');
    expect(wpResult.artifacts[0].path).toBe('admin-branding.php');
  });
});
