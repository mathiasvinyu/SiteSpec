import type { SiteSpec } from '../types.js';

export interface LayoutResolution {
  layoutName: string; // e.g. "DefaultLayout", "LandingLayout", "ContentLayout"
  templateFileName: string; // e.g. "DefaultLayout.astro"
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

