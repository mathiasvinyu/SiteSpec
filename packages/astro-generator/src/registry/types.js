export const COMPONENT_REGISTRY = {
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
    }
};
export function lookupRegistryComponent(componentType) {
    return COMPONENT_REGISTRY[componentType] || null;
}
