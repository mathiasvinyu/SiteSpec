export type CanonicalComponentType =
  | 'hero-banner'
  | 'feature-grid'
  | 'split-content'
  | 'stats-band'
  | 'process-steps'
  | 'testimonial-showcase'
  | 'faq-accordion'
  | 'cta-banner'
  | 'form-section'
  | 'rich-text-block'
  | 'pricing-table'
  | 'comparison-matrix'
  | 'media-gallery'
  | 'logo-cloud'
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
  'process-steps': {
    type: 'process-steps',
    componentName: 'ProcessSteps',
    templateFileName: 'ProcessSteps.astro'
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
  'comparison-matrix': {
    type: 'comparison-matrix',
    componentName: 'ComparisonMatrix',
    templateFileName: 'ComparisonMatrix.astro'
  },
  'media-gallery': {
    type: 'media-gallery',
    componentName: 'MediaGallery',
    templateFileName: 'MediaGallery.astro'
  },
  'logo-cloud': {
    type: 'logo-cloud',
    componentName: 'LogoTicker',
    templateFileName: 'LogoTicker.astro'
  },
  'team-grid': {
    type: 'team-grid',
    componentName: 'TeamGrid',
    templateFileName: 'TeamGrid.astro'
  }
};

const SEMANTIC_INTENT_ALIASES: Record<string, string> = {
  // Banners & alerts
  'emergency-banner': 'cta-banner',
  'alert-banner': 'cta-banner',
  'notification-bar': 'cta-banner',

  // Social proof & trust
  'trust-badges': 'logo-cloud',
  'client-logos': 'logo-cloud',
  'logo-ticker': 'logo-cloud',
  'partner-strip': 'logo-cloud',
  'stats-counter': 'logo-cloud',
  'social-proof': 'testimonial-showcase',
  'social-proof-testimonials': 'testimonial-showcase',
  'reviews': 'testimonial-showcase',
  'client-testimonials': 'testimonial-showcase',

  // Galleries, tours, showcases
  'equipment-fleet': 'media-gallery',
  'surgical-suite-tour': 'media-gallery',
  'facility-tour': 'media-gallery',
  'project-gallery': 'media-gallery',
  'portfolio-grid': 'media-gallery',

  // Process & steps
  'workflow-steps': 'process-steps',
  'timeline': 'process-steps',
  'how-it-works': 'process-steps',
  'curriculum-steps': 'process-steps',

  // Results, settlement & stats
  'settlement-list': 'stats-band',
  'case-results': 'stats-band',
  'metrics': 'stats-band',
  'impact-numbers': 'stats-band',

  // Catalogs & grids
  'curriculum-catalog': 'feature-grid',
  'services-overview': 'feature-grid',
  'capabilities-grid': 'feature-grid'
};

export function lookupRegistryComponent(componentType: string): ComponentMetadata | null {
  if (COMPONENT_REGISTRY[componentType]) {
    return COMPONENT_REGISTRY[componentType];
  }
  const aliased = SEMANTIC_INTENT_ALIASES[componentType];
  if (aliased && COMPONENT_REGISTRY[aliased]) {
    return COMPONENT_REGISTRY[aliased];
  }
  return null;
}

