/**
 * Contract interfaces for Factory Validation Engine
 */

import {
  ValidationProject,
  ValidationScorecard,
  RefinementScenario,
  ValidationFinding,
  ValidationDashboardSummary
} from './types.js';

export interface ProjectLifecycleOptions {
  projectId: string;
  targetAdapter: 'astro' | 'nextjs';
  runRefinement?: boolean;
  refinementType?: 'add-careers' | 'add-location' | 'improve-lead-gen' | 'add-resource-library';
  outputDirectory?: string;
}

export interface ProjectLifecycleResult {
  project: ValidationProject;
  scorecard: ValidationScorecard;
  refinementResult?: RefinementScenario;
  findings: ValidationFinding[];
  generatedFilesCount: number;
  buildStatus: 'success' | 'failure';
}

export interface IFactoryValidationRunner {
  runProjectLifecycle(options: ProjectLifecycleOptions): Promise<ProjectLifecycleResult>;
  runFullMatrix(options?: { targetAdapter?: 'astro' | 'nextjs' }): Promise<ValidationDashboardSummary>;
  evaluateScorecard(projectId: string): Promise<ValidationScorecard>;
  runRefinementScenario(projectId: string, scenarioType: string): Promise<RefinementScenario>;
}

export interface IValidationDashboardReporter {
  formatCliReport(summary: ValidationDashboardSummary): string;
  exportSummaryJson(summary: ValidationDashboardSummary, filePath: string): Promise<void>;
}
