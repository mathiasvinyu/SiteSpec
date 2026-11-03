import type {
  UnusedEntityReport,
  BlockedApprovalReport,
  ObjectiveCoverageReport,
  RiskAssessmentReport,
  RecentChangeSummary,
  ProjectContextBundle
} from '../types.js';
import { ContextBundler } from '../context/context-bundler.js';

export interface ISubAnalyzers {
  unusedEntityAnalyzer: { analyze(projectRoot: string): Promise<UnusedEntityReport> };
  blockedApprovalAnalyzer: { analyze(projectRoot: string): Promise<BlockedApprovalReport> };
  objectiveCoverageAnalyzer: { analyze(projectRoot: string): Promise<ObjectiveCoverageReport> };
  riskAssessmentAnalyzer: { analyze(projectRoot: string): Promise<RiskAssessmentReport> };
  recentChangesAnalyzer: { analyze(projectRoot: string, days?: number): Promise<RecentChangeSummary> };
}

export class DeterministicAnalyzer {
  constructor(private analyzers: ISubAnalyzers) {}

  async findUnusedEntities(projectRoot: string): Promise<UnusedEntityReport> {
    return this.analyzers.unusedEntityAnalyzer.analyze(projectRoot);
  }

  async findBlockedApprovals(projectRoot: string): Promise<BlockedApprovalReport> {
    return this.analyzers.blockedApprovalAnalyzer.analyze(projectRoot);
  }

  async auditObjectiveCoverage(projectRoot: string): Promise<ObjectiveCoverageReport> {
    return this.analyzers.objectiveCoverageAnalyzer.analyze(projectRoot);
  }

  async assessRisks(projectRoot: string): Promise<RiskAssessmentReport> {
    return this.analyzers.riskAssessmentAnalyzer.analyze(projectRoot);
  }

  async getRecentChanges(projectRoot: string, days?: number): Promise<RecentChangeSummary> {
    return this.analyzers.recentChangesAnalyzer.analyze(projectRoot, days);
  }

  async buildContextBundle(projectRoot: string): Promise<ProjectContextBundle> {
    const [unusedEntities, blockedApprovals, objectiveCoverage, riskAssessment, recentChanges] =
      await Promise.all([
        this.findUnusedEntities(projectRoot),
        this.findBlockedApprovals(projectRoot),
        this.auditObjectiveCoverage(projectRoot),
        this.assessRisks(projectRoot),
        this.getRecentChanges(projectRoot)
      ]);

    return ContextBundler.compileBundle({
      unusedEntities,
      blockedApprovals,
      objectiveCoverage,
      riskAssessment,
      recentChanges
    });
  }
}

