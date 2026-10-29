export type CanonicalComponentType = 'hero-banner' | 'feature-grid' | 'split-content' | 'stats-band' | 'testimonial-showcase' | 'faq-accordion' | 'cta-banner' | 'form-section' | 'rich-text-block';
export interface ComponentMetadata {
    type: CanonicalComponentType;
    componentName: string;
    templateFileName: string;
}
export declare const COMPONENT_REGISTRY: Record<string, ComponentMetadata>;
export declare function lookupRegistryComponent(componentType: string): ComponentMetadata | null;
