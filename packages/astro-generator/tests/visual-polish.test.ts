import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { parseSiteSpec } from '../../../src/canonical/serializer.js';
import { REFERENCE_PROJECT_SPEC } from '../../../src/cli/reference-project.js';
import { generateAstroSite } from '../src/index.js';
import { buildGoogleFontsUrl, resolveTokensToCss } from '../src/pipeline/02-resolve-tokens.js';

let outDir: string;
let spec: any;

beforeAll(async () => {
  outDir = fs.mkdtempSync(path.join(os.tmpdir(), 'sitespec-visual-polish-'));
  spec = parseSiteSpec(fs.readFileSync(REFERENCE_PROJECT_SPEC, 'utf8'));
  const res = await generateAstroSite(spec, { outDir, mode: 'clean', cms: 'none' });
  expect(res.success).toBe(true);
});

afterAll(() => {
  fs.rmSync(outDir, { recursive: true, force: true });
});

describe('Generated Website Visual Polish & Design System Fidelity (043)', () => {
  it('emits semantic --color-bg-* aliases, spacing.tokens, typography scale, brand direction vars, and color-mix accents', () => {
    const css = resolveTokensToCss(spec);
    expect(css).toContain('--color-background-primary:');
    expect(css).toContain('--color-bg-primary:');
    expect(css).toContain('--color-bg-secondary:');
    expect(css).toContain('--space-section-y:');
    expect(css).toContain('--container-max-width:');
    expect(css).toContain('--text-h1:');
    expect(css).toContain('--section-pad-y:');
    expect(css).toContain('--card-radius:');
    expect(css).toContain('--btn-radius:');
    expect(css).toContain('color-mix(in srgb, var(--color-action-primary');
    expect(css).not.toContain('79, 70, 229');
  });

  it('builds a deterministic Google Fonts URL and injects it into BaseHead.astro', () => {
    const fontsUrl = buildGoogleFontsUrl(spec);
    expect(fontsUrl).toMatch(/^https:\/\/fonts\.googleapis\.com\/css2\?/);
    const baseHead = fs.readFileSync(path.join(outDir, 'src/components/BaseHead.astro'), 'utf8');
    expect(baseHead).toContain('fonts.googleapis.com/css2');
    expect(baseHead).not.toContain('{{GOOGLE_FONTS_LINK}}');
  });

  it('renders real brand identity, unicode copyright, skip link, and responsive mobile nav in Header & Footer', () => {
    const navJson = JSON.parse(fs.readFileSync(path.join(outDir, 'src/data/navigation.json'), 'utf8'));
    expect(navJson.brandName).toBe(spec.business.brandName);
    expect(navJson.footer.copyrightNotice).toContain('©');
    expect(navJson.footer.copyrightNotice).not.toContain('&copy;');

    const header = fs.readFileSync(path.join(outDir, 'src/components/navigation/Header.astro'), 'utf8');
    expect(header).toContain('{brandName}');
    expect(header).toContain('skip-link');
    expect(header).toContain('ss-nav-mobile');
    expect(header).not.toContain('>SiteSpec<');
  });

  it('resolves CTA targetPageId references to real canonical URLs in emitted Astro pages', () => {
    const home = fs.readFileSync(path.join(outDir, 'src/pages/index.astro'), 'utf8');
    expect(home).toContain('"targetPageId":');
    expect(home).toContain('"targetUrl": "/');
  });

  it('dispatches page-header and trust-badges cleanly and removes wireframe/contractor/fictional relics', () => {
    const dispatcher = fs.readFileSync(path.join(outDir, 'src/components/registry/BlockDispatcher.astro'), 'utf8');
    expect(dispatcher).toContain("bType === 'pageHeader'");
    expect(dispatcher).toContain("clean.includes('trust')");

    const hero = fs.readFileSync(path.join(outDir, 'src/components/registry/Hero.astro'), 'utf8');
    expect(hero).not.toContain('Licensed & Insured');
    expect(hero).not.toContain('#ef4444');
    expect(hero).toContain("variant === 'page-header'");

    const richText = fs.readFileSync(path.join(outDir, 'src/components/registry/RichText.astro'), 'utf8');
    expect(richText).toContain('props.headline');
    expect(richText).toContain('props.body');

    const cta = fs.readFileSync(path.join(outDir, 'src/components/registry/CTA.astro'), 'utf8');
    expect(cta).toContain('props.headline');
    expect(cta).toContain('props.supportingCopy');

    const logoTicker = fs.readFileSync(path.join(outDir, 'src/components/registry/LogoTicker.astro'), 'utf8');
    expect(logoTicker).toContain('props.badgeItems');
    expect(logoTicker).not.toContain('Apex Dynamics');
    expect(logoTicker).not.toContain('Veridian Capital');
  });
});
