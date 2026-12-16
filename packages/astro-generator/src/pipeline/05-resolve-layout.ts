import type { SiteSpec } from '../types.js';

export interface LayoutResolution {
  layoutName: string; // e.g. "DefaultLayout", "LandingLayout", "ContentLayout"
  templateFileName: string; // e.g. "DefaultLayout.astro"
}

export type VisualArchetype = 'editorial-minimal' | 'bold-asymmetric' | 'corporate-structured' | 'warm-craft' | 'dark-tech';

export function resolveVisualArchetype(spec: SiteSpec): VisualArchetype {
  const personality = ((spec.designSystem as any)?.brand?.personality || []).map((p: string) => String(p).toLowerCase()).join(' ');
  if (/dark|tech|cyber|developer|futur|neon|ai|saas/.test(personality)) return 'dark-tech';
  if (/bold|edgy|vibrant|playful|creative|asymmetric|disrupt/.test(personality)) return 'bold-asymmetric';
  if (/warm|craft|artisan|organic|human|hospitality|studio/.test(personality)) return 'warm-craft';
  if (/editorial|minimal|luxury|refined|calm|clean|swiss/.test(personality)) return 'editorial-minimal';
  return 'corporate-structured';
}

export function resolveDefaultSectionVariant(archetype: VisualArchetype, componentType: string): string | undefined {
  const map: Record<VisualArchetype, Record<string, string>> = {
    'editorial-minimal': { hero: 'minimal', featureGrid: 'list', splitContent: 'editorial', cta: 'minimal' },
    'bold-asymmetric': { hero: 'split', featureGrid: 'bento', splitContent: 'asymmetric', cta: 'bold' },
    'corporate-structured': { hero: 'centered', featureGrid: 'cards', splitContent: 'standard', cta: 'banner' },
    'warm-craft': { hero: 'split', featureGrid: 'cards', splitContent: 'editorial', cta: 'soft' },
    'dark-tech': { hero: 'split', featureGrid: 'bento', splitContent: 'asymmetric', cta: 'glow' }
  };
  return map[archetype]?.[componentType];
}

export function resolveLayoutForTemplate(templateId?: string): LayoutResolution {
  switch (templateId) {
    case 'landing-page':
    case 'landing':
      return {
        layoutName: 'LandingLayout',
        templateFileName: 'LandingLayout.astro'
      };
    case 'content-page':
    case 'content':
    case 'editorial':
      return {
        layoutName: 'ContentLayout',
        templateFileName: 'ContentLayout.astro'
      };
    case 'default':
    default:
      return {
        layoutName: 'DefaultLayout',
        templateFileName: 'DefaultLayout.astro'
      };
  }
}

