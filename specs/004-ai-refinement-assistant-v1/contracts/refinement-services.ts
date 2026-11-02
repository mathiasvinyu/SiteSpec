import type {
  RefinementRequest,
  RefinementIntent,
  ChangeProposal,
  BlueprintImpactReport,
  ProposalReview,
  RefinementAuditRecord
} from '../data-model';

/**
 * Service interfaces across packages
 */

export interface IIntentAnalysisEngine {
  analyzeIntent(request: RefinementRequest): Promise<RefinementIntent>;
}

export interface IChangePlanningEngine {
  createProposal(
    request: RefinementRequest,
    intent: RefinementIntent,
    baselineSpec: unknown
  ): Promise<ChangeProposal>;
}

export interface IChangeRationaleGenerator {
  generateRationale(
    operation: unknown,
    context: { intent: RefinementIntent; baselineSpec: unknown }
  ): Promise<string>;
}

export interface IBlueprintImpactAnalyzer {
  analyzeProposalImpact(
    proposal: ChangeProposal,
    baselineSpec: unknown
  ): Promise<BlueprintImpactReport>;
}

export interface IRefinementAssistantService {
  /**
   * Process a natural language refinement request into a first-class ChangeProposal
   * complete with intent, proposedOperations, rationales, impactAnalysis, and diff
   */
  requestRefinement(prompt: string, options?: { author?: string }): Promise<ChangeProposal>;

  /**
   * Record human review decision
   */
  reviewProposal(
    proposalId: string,
    decision: 'APPROVE' | 'REJECT' | 'REQUEST_CHANGES',
    feedback?: string
  ): Promise<ProposalReview>;

  /**
   * Apply an approved proposal to create a new revision
   */
  applyProposal(
    proposalId: string,
    reviewer: string
  ): Promise<{
    auditRecord: RefinementAuditRecord;
    newRevisionId: string;
  }>;

  /**
   * List existing proposals
   */
  listProposals(): Promise<ChangeProposal[]>;

  /**
   * Get single proposal by ID
   */
  getProposal(proposalId: string): Promise<ChangeProposal | null>;
}

