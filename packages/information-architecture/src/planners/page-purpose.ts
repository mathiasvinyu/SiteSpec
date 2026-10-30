export type PagePurpose =
  | 'awareness'
  | 'consideration'
  | 'decision'
  | 'support'
  | 'trust_building'
  | 'conversion';

export interface PagePurposeMapping {
  primaryPurpose: PagePurpose;
  secondaryPurposes: PagePurpose[];
}

export function determinePagePurpose(archetype: string): PagePurposeMapping {
  switch (archetype) {
    case 'home':
      return { primaryPurpose: 'awareness', secondaryPurposes: ['consideration', 'conversion'] };
    case 'about':
      return { primaryPurpose: 'trust_building', secondaryPurposes: ['awareness'] };
    case 'services_hub':
    case 'products_hub':
      return { primaryPurpose: 'consideration', secondaryPurposes: ['awareness'] };
    case 'service_detail':
    case 'product_detail':
      return { primaryPurpose: 'decision', secondaryPurposes: ['conversion', 'consideration'] };
    case 'case_studies_hub':
    case 'case_study_detail':
    case 'testimonials':
      return { primaryPurpose: 'trust_building', secondaryPurposes: ['decision'] };
    case 'locations_hub':
    case 'location_detail':
      return { primaryPurpose: 'decision', secondaryPurposes: ['conversion'] };
    case 'blog_hub':
    case 'blog_detail':
      return { primaryPurpose: 'awareness', secondaryPurposes: ['trust_building'] };
    case 'faq':
    case 'support':
      return { primaryPurpose: 'support', secondaryPurposes: ['decision'] };
    case 'contact':
    case 'landing':
      return { primaryPurpose: 'conversion', secondaryPurposes: ['decision'] };
    case 'legal':
      return { primaryPurpose: 'support', secondaryPurposes: [] };
    default:
      return { primaryPurpose: 'awareness', secondaryPurposes: [] };
  }
}

