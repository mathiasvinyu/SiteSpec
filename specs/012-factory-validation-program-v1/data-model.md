# Data Model: Specification Factory Validation Program v1

**Feature**: Specification Factory Validation Program v1
**Status**: Completed
**Date**: 2026-11-04

---

## 1. Entities & Data Structures

### 1.1 ValidationProject

Represents an individual project instance subjected to the factory validation lifecycle.

```typescript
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
```

---

### 1.2 ValidationScorecard

Captures multidimensional quality evaluation results for a single project.

```typescript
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
```

---

### 1.3 RefinementScenario

Tracks the execution of post-generation refinement mutation stress-tests.

```typescript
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
```

---

### 1.4 ValidationFinding

Represents systemic platform gaps, defects, or strategic discoveries uncovered during validation.

```typescript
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
```

---

### 1.5 ValidationDashboardSummary

Aggregates program-wide results across all 10 projects.

```typescript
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
```

---

## 2. Validation Rules & Invariants

1. **Matrix Coverage**: Exactly 10 projects MUST be validated covering all 4 defined sectors:
   - 3 Professional Services projects
   - 3 Local Business projects
   - 3 Digital projects
   - 1 Complex project (Multi-location Enterprise)
2. **Score Range Invariant**: All dimensional scores and the overall composite score MUST be clamped between 0 and 100 inclusive.
3. **Deterministic Regeneration Invariant**: Given the same project fixture and generator version, the generated artifact bundle hash MUST be identical.
4. **Governance Invariant**: No refinement mutation may be approved if it introduces syntactic schema violations or unresolvable referential errors.

