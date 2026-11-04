import { Accelerator, PageTemplate, EntityTemplate } from './accelerator.contract';

export interface CompanyPreferences {
  companyName: string;
  industry?: string;
  toneOfVoice?: string;
  brandColors?: {
    primary?: string;
    secondary?: string;
    accent?: string;
  };
  customOfferings?: string[];
  locations?: string[];
}

export interface ProjectRequirements {
  projectId: string;
  includedFeatures?: string[];
  additionalPages?: PageTemplate[];
  additionalEntities?: EntityTemplate[];
  customTokens?: Record<string, any>;
  excludedPageIds?: string[];
  excludedEntityIds?: string[];
}

export interface BlueprintImpact {
  category: 'architecture' | 'content' | 'design' | 'discovery';
  action: 'added' | 'modified' | 'removed';
  targetId: string;
  summary: string;
}

export interface RecommendationSummary {
  category: 'architecture' | 'content' | 'design' | 'discovery';
  count: number;
  items: string[];
}

export interface AcceleratorApplicationResult {
  applicationId: string;
  projectId: string;
  appliedAccelerators: { id: string; version: string }[];
  impacts: BlueprintImpact[];
  summary: RecommendationSummary[];
  generatedBlueprint: {
    discovery: any;
    architecture: any;
    content: any;
    design: any;
  };
  provenance: {
    appliedAt: string;
    engineVersion: string;
  };
}

export interface AcceleratorApplicationEngine {
  apply(
    baseAccelerators: Accelerator[],
    preferences?: CompanyPreferences,
    requirements?: ProjectRequirements
  ): Promise<AcceleratorApplicationResult>;
}

