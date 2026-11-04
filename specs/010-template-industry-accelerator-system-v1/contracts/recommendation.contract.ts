import { Accelerator } from './accelerator.contract';

export interface BusinessProfile {
  companyName: string;
  industry?: string;
  description: string;
  targetAudience?: string[];
  primaryGoals?: string[];
  businessModel?: 'b2b' | 'b2c' | 'marketplace' | 'saas' | 'services' | 'nonprofit';
  offerings?: string[];
}

export interface AcceleratorRecommendation {
  acceleratorId: string;
  confidence: number;
  reasons: string[];
  expectedBenefits: string[];
  suggestedModularAddons?: string[];
}

export interface RecommendationEngine {
  recommend(profile: BusinessProfile, availableAccelerators: Accelerator[]): Promise<AcceleratorRecommendation[]>;
}

