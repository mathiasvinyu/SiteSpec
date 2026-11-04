import { IndustrySector } from '../types.js';

export interface ArchetypeDefinition {
  id: string;
  name: string;
  industry: string;
  sector: IndustrySector;
  discoveryIntent: {
    businessName: string;
    tagline: string;
    coreOfferings: string[];
    targetAudience: string[];
    keyDifferentiators: string[];
  };
  sitemap: Array<{
    path: string;
    title: string;
    type: 'static' | 'dynamic' | 'landing' | 'detail';
    sections: string[];
  }>;
  contentTypes: Array<{
    name: string;
    slug: string;
    fields: Array<{ name: string; type: string; required: boolean }>;
  }>;
  designTokens: {
    primaryColor: string;
    secondaryColor: string;
    fontFamily: string;
    radius: string;
  };
  acceleratorKey?: string;
  suggestedRefinement: 'add-careers' | 'add-location' | 'improve-lead-gen' | 'add-resource-library';
}
