import { BusinessProfile } from './business-profile.js';

export type DiscoveryStage =
  | 'business_basics'
  | 'audience'
  | 'offerings'
  | 'goals_and_ctas'
  | 'content_priorities'
  | 'review';

export interface DiscoveryMessage {
  id: string;
  role: 'user' | 'assistant' | 'system';
  content: string;
  timestamp: string;
  metadata?: {
    stage?: DiscoveryStage;
    generatedQuestions?: string[];
  };
}

export interface DiscoveryQuestion {
  id: string;
  stage: DiscoveryStage;
  targetSection: keyof BusinessProfile;
  targetField?: string;
  question: string;
  rationale: string;
  importance: 'critical' | 'recommended' | 'optional';
  suggestedAnswers?: string[];
}

export interface DiscoverySession {
  id: string;
  createdAt: string;
  updatedAt: string;
  currentStage: DiscoveryStage;
  messages: DiscoveryMessage[];
  profile: BusinessProfile;
  isComplete: boolean;
}

