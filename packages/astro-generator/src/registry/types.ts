export type CanonicalComponentType =
  | 'hero-banner'
  | 'feature-grid'
  | 'split-content'
  | 'stats-band'
  | 'testimonial-showcase'
  | 'faq-accordion'
  | 'cta-banner'
  | 'form-section'
  | 'rich-text-block'
  | 'pricing-table'
  | 'team-grid';

export interface ComponentMetadata {
  type: CanonicalComponentType;
  componentName: string;
  templateFileName: string;
}

export const COMPONENT_REGISTRY: Record<string, ComponentMetadata> = {
  'hero-banner': {
    type: 'hero-banner',
    componentName: 'Hero',
    templateFileName: 'Hero.astro'
  },
  'feature-grid': {
    type: 'feature-grid',
    componentName: 'FeatureGrid',
    templateFileName: 'FeatureGrid.astro'
  },
  'split-content': {
    type: 'split-content',
    componentName: 'SplitContent',
    templateFileName: 'SplitContent.astro'
  },
  'stats-band': {
    type: 'stats-band',
    componentName: 'Stats',
    templateFileName: 'Stats.astro'
  },
  'testimonial-showcase': {
    type: 'testimonial-showcase',
    componentName: 'Testimonials',
    templateFileName: 'Testimonials.astro'
  },
  'faq-accordion': {
    type: 'faq-accordion',
    componentName: 'FAQ',
    templateFileName: 'FAQ.astro'
  },
  'cta-banner': {
    type: 'cta-banner',
    componentName: 'CTA',
    templateFileName: 'CTA.astro'
  },
  'form-section': {
    type: 'form-section',
    componentName: 'ContactForm',
    templateFileName: 'ContactForm.astro'
  },
  'rich-text-block': {
    type: 'rich-text-block',
    componentName: 'RichText',
    templateFileName: 'RichText.astro'
  },
  'pricing-table': {
    type: 'pricing-table',
    componentName: 'PricingTable',
    templateFileName: 'PricingTable.astro'
  },
  'team-grid': {
    type: 'team-grid',
    componentName: 'TeamGrid',
    templateFileName: 'TeamGrid.astro'
  }
};

export function lookupRegistryComponent(componentType: string): ComponentMetadata | null {
  return COMPONENT_REGISTRY[componentType] || null;
}

