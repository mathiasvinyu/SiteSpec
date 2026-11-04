/**
 * Core types for Factory Validation Engine
 */

export type IndustrySector =
  | 'professional-services'
  | 'local-business'
  | 'digital'
  | 'complex';

export type LifecycleStage =
  | 'discovery'
  | 'architecture'
  | 'content-model'
  | 'design-system'
  | 'sitespec'
  | 'review'
  | 'generation'
  | 'deployment'
  | 'completed'
  | 'failed';

export interface ValidationProject {
  id: string; // e.g. "acc-firm-ledger"
  name: string; // e.g. "Apex Accounting & Advisory"
  industry: string; // e.g. "Accounting Firm"
  sector: IndustrySector;
  archetypeKey: string;
  lifecycleStage: LifecycleStage;
  specificationPath?: string;
  generatedArtifactPath?: string;
  error?: string;
  updatedAt: string;
}

export interface DimensionScore {
  score: number; // 0 to 100
  weight: number; // e.g. 0.20
  metrics: Record<string, number | boolean | string>;
  findings: string[];
}

export interface ValidationScorecard {
  id: string;
  projectId: string;
  overallScore: number; // 0 to 100 weighted
  passed: boolean; // overallScore >= threshold (default 80)
  planningQuality: DimensionScore;
  siteSpecQuality: DimensionScore;
  generatedSiteQuality: DimensionScore;
  acceleratorQuality: DimensionScore;
  aiRefinementQuality: DimensionScore;
  evaluatedAt: string;
}

export type RefinementMutationType =
  | 'add-careers'
  | 'add-location'
  | 'improve-lead-gen'
  | 'add-resource-library'
  | 'custom';

export interface RefinementScenario {
  id: string;
  projectId: string;
  mutationType: RefinementMutationType;
  promptText: string;
  affectedPages: string[];
  affectedEntities: string[];
  impactAnalysisAccuracy: number; // 0-100
  diffIntelligibilityScore: number; // 0-100
  governancePassed: boolean;
  validationErrorsCount: number;
  findings: string[];
}

export type FindingCategory =
  | 'missing-planning-pattern'
  | 'weak-accelerator'
  | 'sitespec-gap'
  | 'ux-improvement';

export type FindingSeverity = 'critical' | 'major' | 'minor';

export interface ValidationFinding {
  id: string;
  projectId?: string;
  category: FindingCategory;
  severity: FindingSeverity;
  title: string;
  description: string;
  evidence: string;
  recommendedAction: string;
}

export interface SectorSummary {
  sector: IndustrySector;
  totalProjects: number;
  passedProjects: number;
  averageScore: number;
}

export interface ValidationDashboardSummary {
  programId: string;
  generatedAt: string;
  totalProjects: number;
  passedCount: number;
  failedCount: number;
  passRatePercentage: number;
  averageOverallScore: number;
  averageDimensionalScores: {
    planningQuality: number;
    siteSpecQuality: number;
    generatedSiteQuality: number;
    acceleratorQuality: number;
    aiRefinementQuality: number;
  };
  sectorSummaries: SectorSummary[];
  projectScorecards: ValidationScorecard[];
  findingsByCategory: Record<FindingCategory, ValidationFinding[]>;
  strategicRecommendations: string[];
}

