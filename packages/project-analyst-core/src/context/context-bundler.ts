import type {
  ProjectContextBundle,
  UnusedEntityReport,
  BlockedApprovalReport,
  ObjectiveCoverageReport,
  RiskAssessmentReport,
  RecentChangeSummary
} from '../types.js';

export interface ContextBundleOptions {
  projectName?: string;
  version?: string;
  unusedEntities: UnusedEntityReport;
  blockedApprovals: BlockedApprovalReport;
  objectiveCoverage: ObjectiveCoverageReport;
  riskAssessment: RiskAssessmentReport;
  recentChanges: RecentChangeSummary;
  pagesCount?: number;
  contentTypesCount?: number;
  componentsCount?: number;
  businessObjectivesCount?: number;
}

export class ContextBundler {
  static compileBundle(options: ContextBundleOptions): ProjectContextBundle {
    return {
      projectMetadata: {
        name: options.projectName || 'SiteSpec Project',
        version: options.version || '1.0.0',
        generatedAt: new Date().toISOString()
      },
      specificationOverview: {
        pagesCount: options.pagesCount ?? 0,
        contentTypesCount: options.contentTypesCount ?? 0,
        componentsCount: options.componentsCount ?? 0,
        businessObjectivesCount: options.businessObjectivesCount ?? 0
      },
      unusedEntities: options.unusedEntities,
      blockedApprovals: options.blockedApprovals,
      objectiveCoverage: options.objectiveCoverage,
      riskAssessment: options.riskAssessment,
      recentChanges: options.recentChanges
    };
  }
}

