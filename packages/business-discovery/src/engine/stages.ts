import { DiscoveryStage } from '../types/discovery-session.js';
import { BusinessProfile } from '../types/business-profile.js';

export interface StageDefinition {
  stage: DiscoveryStage;
  label: string;
  nextStage: DiscoveryStage | null;
  isReadyToAdvance: (profile: BusinessProfile) => boolean;
}

export const DISCOVERY_STAGES: Record<DiscoveryStage, StageDefinition> = {
  business_basics: {
    stage: 'business_basics',
    label: 'Business Basics',
    nextStage: 'audience',
    isReadyToAdvance: (profile) => Boolean(profile.overview?.name && profile.overview.name.length > 0)
  },
  audience: {
    stage: 'audience',
    label: 'Target Audience',
    nextStage: 'offerings',
    isReadyToAdvance: (profile) => Boolean(profile.audience?.primaryPersona?.name)
  },
  offerings: {
    stage: 'offerings',
    label: 'Services & Products',
    nextStage: 'goals_and_ctas',
    isReadyToAdvance: (profile) =>
      Boolean(profile.offerings?.services?.length > 0 || profile.offerings?.products?.length > 0)
  },
  goals_and_ctas: {
    stage: 'goals_and_ctas',
    label: 'Goals & Conversions',
    nextStage: 'content_priorities',
    isReadyToAdvance: (profile) => Boolean(profile.goals?.primaryGoal)
  },
  content_priorities: {
    stage: 'content_priorities',
    label: 'Content Priorities',
    nextStage: 'review',
    isReadyToAdvance: () => true
  },
  review: {
    stage: 'review',
    label: 'Review & Sign-Off',
    nextStage: null,
    isReadyToAdvance: (profile) => profile.metadata.status === 'approved'
  }
};

