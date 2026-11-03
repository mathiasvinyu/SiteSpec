import type {
  AnalystQuery,
  AnalystResponse,
  ProjectContextBundle,
  UnusedEntityReport,
  BlockedApprovalReport,
  ObjectiveCoverageReport,
  RiskAssessmentReport,
  RecentChangeSummary
} from '../data-model';

/**
 * Deterministic analysis engines operating over structured project data.
 */
export interface IDeterministicProjectAnalyzer {
  /**
   * Scans content models and blueprints to find unused/orphaned entities.
   */
  findUnusedEntities(projectRoot: string): Promise<UnusedEntityReport>;

  /**
   * Scans review cycles and comments to find blocked approvals.
   */
  findBlockedApprovals(projectRoot: string): Promise<BlockedApprovalReport>;

  /**
   * Compares business objectives with specification pages and components.
   */
  auditObjectiveCoverage(projectRoot: string): Promise<ObjectiveCoverageReport>;

  /**
   * Assesses project risk indicators based on churn, contention, and complexity.
   */
  assessRisks(projectRoot: string): Promise<RiskAssessmentReport>;

  /**
   * Aggregates recent changes across timeline milestones and diffs.
   */
  getRecentChanges(projectRoot: string, days?: number): Promise<RecentChangeSummary>;

  /**
   * Compiles the full deterministic context bundle.
   */
  buildContextBundle(projectRoot: string): Promise<ProjectContextBundle>;
}

/**
 * Higher-order AI project analyst service synthesizing insights and answering questions.
 */
export interface IProjectAnalystService {
  /**
   * Process a natural language question with optional intent and scope constraints.
   */
  ask(query: AnalystQuery, projectRoot: string): Promise<AnalystResponse>;

  /**
   * Quick-run specific analysis categories without free-form natural language generation.
   */
  runAudit(category: 'unused' | 'blocked' | 'objectives' | 'risks' | 'changes', projectRoot: string): Promise<AnalystResponse>;
}

