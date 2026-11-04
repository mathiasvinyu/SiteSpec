/**
 * Contract: Factory Validation Engine & Program Runner
 */

import {
  ValidationProject,
  ValidationScorecard,
  RefinementScenario,
  ValidationFinding,
  ValidationDashboardSummary,
  IndustrySector
} from '../data-model';

export interface ProjectLifecycleOptions {
  projectId: string;
  targetAdapter: 'astro' | 'nextjs';
  runRefinement: boolean;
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
  /**
   * Runs the complete lifecycle for a single project archetype.
   */
  runProjectLifecycle(options: ProjectLifecycleOptions): Promise<ProjectLifecycleResult>;

  /**
   * Executes the full 10-project matrix program.
   */
  runFullMatrix(options?: { targetAdapter?: 'astro' | 'nextjs' }): Promise<ValidationDashboardSummary>;

  /**
   * Evaluates quality scores for an existing project specification and generation bundle.
   */
  evaluateScorecard(projectId: string): Promise<ValidationScorecard>;

  /**
   * Applies an AI refinement mutation scenario to a project.
   */
  runRefinementScenario(projectId: string, scenarioType: string): Promise<RefinementScenario>;
}

export interface IValidationDashboardReporter {
  /**
   * Formats the program results into a human-readable CLI table.
   */
  formatCliReport(summary: ValidationDashboardSummary): string;

  /**
   * Exports the program summary to structured JSON.
   */
  exportSummaryJson(summary: ValidationDashboardSummary, filePath: string): Promise<void>;
}

