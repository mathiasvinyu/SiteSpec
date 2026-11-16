import { describe, it, expect } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import { generateAstroSite } from '../src/index.js';
import { generateSiteSpecFromDiscovery } from '../../../src/studio/discovery-engine.js';
import { INDUSTRY_RECIPES } from '@sitespec/accelerator-engine';

describe('Industry Layout Recipes & Multi-Variant Section Generation', () => {
  it('generates distinct wireframes and variants for SaaS vs Professional Services', async () => {
    // 1. Generate SaaS spec from Discovery Engine
    const saasSpec = generateSiteSpecFromDiscovery({
      businessName: 'TelemetryCloud',
      archetype: 'saas',
      headline: 'Autonomous Cloud Observability',
      subheadline: 'Sub-millisecond traces across all microservices'
    });

    // 2. Generate Professional Services spec
    const advisorySpec = generateSiteSpecFromDiscovery({
      businessName: 'Apex Capital Partners',
      archetype: 'professional-services',
      headline: 'Global Sovereign Advisory',
      subheadline: 'Strategic corporate finance and M&A architecture'
    });

    // Verify canonical specs have different layouts and section variants
    const saasHome = saasSpec.pages.find((p: any) => p.isHome || p.path === '/');
    const advisoryHome = advisorySpec.pages.find((p: any) => p.isHome || p.path === '/');

    expect(saasHome).toBeDefined();
    expect(advisoryHome).toBeDefined();

    // Verify sections count and types reflect industry recipes
    const saasComponents = saasHome.sections.map((s: any) => s.componentType);
    const advisoryComponents = advisoryHome.sections.map((s: any) => s.componentType);

    expect(saasComponents).toContain('logo-cloud');
    expect(saasComponents).toContain('pricing-table');

    expect(advisoryComponents).toContain('stats-band');
    expect(advisoryComponents).toContain('media-gallery');

    // Verify distinct layout variants
    const saasHero = saasHome.sections.find((s: any) => s.componentType === 'hero-banner');
    const advisoryHero = advisoryHome.sections.find((s: any) => s.componentType === 'hero-banner');
    expect(saasHero.variant).toBe('split-visual');
    expect(advisoryHero.variant).toBe('editorial-asymmetric');

    const saasFeatures = saasHome.sections.find((s: any) => s.componentType === 'feature-grid');
    const advisoryFeatures = advisoryHome.sections.find((s: any) => s.componentType === 'feature-grid');
    expect(saasFeatures.variant).toBe('bento-box');
    expect(advisoryFeatures.variant).toBe('numbered-process');

    // 3. Compile to Astro Project files
    const saasOutDir = path.join(os.tmpdir(), `sitespec-saas-${Date.now()}`);
    const advisoryOutDir = path.join(os.tmpdir(), `sitespec-advisory-${Date.now()}`);

    const saasResult = await generateAstroSite(saasSpec, { outDir: saasOutDir, mode: 'clean' });
    const advisoryResult = await generateAstroSite(advisorySpec, { outDir: advisoryOutDir, mode: 'clean' });

    if (!saasResult.success) {
      console.error('SAAS DIAGNOSTICS:', saasResult.diagnostics);
    }
    if (!advisoryResult.success) {
      console.error('ADVISORY DIAGNOSTICS:', advisoryResult.diagnostics);
    }

    expect(saasResult.success).toBe(true);
    expect(advisoryResult.success).toBe(true);

    const saasIndexAstro = fs.readFileSync(path.join(saasOutDir, 'src/pages/index.astro'), 'utf8');
    const advisoryIndexAstro = fs.readFileSync(path.join(advisoryOutDir, 'src/pages/index.astro'), 'utf8');

    // Ensure generated Astro files render with the exact variant attributes
    expect(saasIndexAstro).toContain('"variant": "split-visual"');
    expect(saasIndexAstro).toContain('"variant": "bento-box"');

    expect(advisoryIndexAstro).toContain('"variant": "editorial-asymmetric"');
    expect(advisoryIndexAstro).toContain('"variant": "numbered-process"');

    // Also verify Astro component templates exist in registry with variant handlers
    const heroComponent = fs.readFileSync(path.join(saasOutDir, 'src/components/registry/Hero.astro'), 'utf8');
    const featureComponent = fs.readFileSync(path.join(saasOutDir, 'src/components/registry/FeatureGrid.astro'), 'utf8');
    expect(heroComponent).toContain('split-visual');
    expect(heroComponent).toContain('editorial-asymmetric');
    expect(featureComponent).toContain('bento-box');
  });

  it('generates direct action intake layout for local healthcare / contractor', async () => {
    const clinicSpec = generateSiteSpecFromDiscovery({
      businessName: 'Evergreen Health Clinic',
      archetype: 'local-business',
      headline: 'Patient-First Community Medicine'
    });

    const clinicHome = clinicSpec.pages.find((p: any) => p.isHome || p.path === '/');
    const clinicHero = clinicHome.sections.find((s: any) => s.componentType === 'hero-banner');
    expect(clinicHero.variant).toBe('action-intake');

    const clinicOutDir = path.join(os.tmpdir(), `sitespec-clinic-${Date.now()}`);
    const clinicResult = await generateAstroSite(clinicSpec, { outDir: clinicOutDir, mode: 'clean' });
    if (!clinicResult.success) {
      console.error('CLINIC DIAGNOSTICS:', clinicResult.diagnostics);
    }
    expect(clinicResult.success).toBe(true);

    const clinicIndexAstro = fs.readFileSync(path.join(clinicOutDir, 'src/pages/index.astro'), 'utf8');
    expect(clinicIndexAstro).toContain('"variant": "action-intake"');
  });
});
