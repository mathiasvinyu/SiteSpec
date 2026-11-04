import { describe, it, expect } from 'vitest';
import { ArchetypeRegistry } from '../src/archetypes/registry.js';
import { ArchetypeCompiler } from '../src/compiler.js';
import { loadAndValidateSpec } from '../../astro-generator/dist/pipeline/01-load-spec.js';

describe('ArchetypeCompiler Unit Tests', () => {
  it('should compile all 10 registered archetypes into schema-valid SiteSpecs', () => {
    const archetypes = ArchetypeRegistry.getAllArchetypes();
    expect(archetypes.length).toBe(10);

    for (const archetype of archetypes) {
      const compiled = ArchetypeCompiler.compileArchetypeToSiteSpec(archetype);
      
      expect(compiled.archetypeId).toBe(archetype.id);
      expect(compiled.name).toBe(archetype.name);
      expect(compiled.routeCount).toBeGreaterThanOrEqual(5);
      expect(compiled.spec).toBeDefined();

      const validation = loadAndValidateSpec(compiled.spec);
      const errors = validation.diagnostics.filter(d => d.level === 'error');
      
      expect(errors).toHaveLength(0);
      expect(validation.isValid).toBe(true);
    }
  });

  it('should auto-resolve WCAG AA color contrast for borderline brand colors', () => {
    const cloudpulse = ArchetypeRegistry.getArchetype('saas-cloudpulse');
    expect(cloudpulse).toBeDefined();

    const compiled = ArchetypeCompiler.compileArchetypeToSiteSpec(cloudpulse!);
    const actionPrimary = compiled.spec.designSystem.colors.semantic.light.actionPrimary;
    const textOnBrand = compiled.spec.designSystem.colors.semantic.light.textOnBrand;

    // WCAG AA compliant indigo #4F46E5 paired with #FFFFFF
    expect(actionPrimary).toBe('#4F46E5');
    expect(textOnBrand).toBe('#FFFFFF');
  });

  it('should ensure referential integrity for navigation, compliance, and goals', () => {
    const lawFirm = ArchetypeRegistry.getArchetype('law-firm-justice');
    expect(lawFirm).toBeDefined();

    const compiled = ArchetypeCompiler.compileArchetypeToSiteSpec(lawFirm!);
    const pageIds = new Set(compiled.spec.pages.map((p: any) => p.id));

    // Privacy policy page exists and is referenced
    expect(pageIds.has('page-privacy')).toBe(true);
    expect(compiled.spec.site.compliance.privacyPolicyPageId).toBe('page-privacy');

    // Contact page exists and is referenced
    expect(pageIds.has('page-contact')).toBe(true);
    expect(compiled.spec.site.goals[0].targetPageId).toBe('page-contact');

    // Navigation items all point to valid pageIds
    for (const nav of compiled.spec.navigation) {
      for (const item of nav.items) {
        if (item.targetType === 'page') {
          expect(pageIds.has(item.pageId)).toBe(true);
        }
      }
    }
  });
});

