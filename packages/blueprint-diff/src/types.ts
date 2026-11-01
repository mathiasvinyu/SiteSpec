import type { ChangeSet, DiffSummary } from '@sitespec/change-analysis';
import type { ImpactReport } from '@sitespec/impact-analysis';
import type { ValidationDelta } from '@sitespec/version-history';

export interface BlueprintDiffReport {
  sourceVersion: string;
  targetVersion: string;
  generatedAt: string;
  changeSet: ChangeSet;
  impactReport: ImpactReport;
  validationDelta: ValidationDelta;
  summary: DiffSummary;
}

export interface DiffOptions {
  sourceVersionName?: string;
  targetVersionName?: string;
  contextType?: 'BUSINESS' | 'ARCHITECTURE' | 'CONTENT' | 'DESIGN' | 'SITESPEC' | 'AUTO';
}

