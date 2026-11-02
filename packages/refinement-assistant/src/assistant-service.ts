import type { ChangeProposal, RefinementRequest, ProposalReview } from '@sitespec/change-planner';
import { IntentAnalysisEngine } from '@sitespec/change-planner';
import { ProposalBuilder } from '@sitespec/change-planner';
import { BlueprintImpactAnalyzer } from '@sitespec/impact-analysis';
import type { BlueprintImpactReport } from '@sitespec/impact-analysis';
import { DiffBridge } from './diff-bridge.js';
import { FileProposalStore } from './proposal-store.js';
import { ReviewManager } from './review-manager.js';
import { ApprovedChangeApplier } from './approved-change-applier.js';
import { AuditLineageTracker } from './audit-tracker.js';
import type { RefinementAuditRecord } from './audit-tracker.js';

export interface RefinementResult {
  proposal: ChangeProposal;
  impactReport: BlueprintImpactReport;
}

export class RefinementAssistantService {
  private intentEngine: IntentAnalysisEngine;
  private proposalBuilder: ProposalBuilder;
  private impactAnalyzer: BlueprintImpactAnalyzer;
  private diffBridge: DiffBridge;
  private store: FileProposalStore;
  private reviewManager: ReviewManager;
  private applier: ApprovedChangeApplier;
  private auditTracker: AuditLineageTracker;

  constructor() {
    this.intentEngine = new IntentAnalysisEngine();
    this.proposalBuilder = new ProposalBuilder();
    this.impactAnalyzer = new BlueprintImpactAnalyzer();
    this.diffBridge = new DiffBridge();
    this.store = new FileProposalStore();
    this.reviewManager = new ReviewManager(this.store);
    this.applier = new ApprovedChangeApplier();
    this.auditTracker = new AuditLineageTracker();
  }

  async requestRefinement(
    prompt: string,
    baselineSpec: any,
    baselineRevisionId: string = 'v1.0.0',
    author: string = 'User'
  ): Promise<RefinementResult> {
    const request: RefinementRequest = {
      id: `req_${Date.now()}`,
      prompt,
      baselineRevisionId,
      author,
      createdAt: new Date().toISOString()
    };

    const intent = await this.intentEngine.analyzeIntent(request);
    const proposal = this.proposalBuilder.buildProposal(request, intent, baselineSpec);

    // Compute diff and impact
    const diff = this.diffBridge.computeProposalDiff(baselineSpec, proposal);
    const impactReport = this.impactAnalyzer.analyzeProposalImpact(proposal, baselineSpec);

    proposal.diff = diff;
    proposal.impactAnalysis = impactReport;

    // Persist staged proposal
    await this.store.saveProposal(proposal);

    return { proposal, impactReport };
  }

  async reviewProposal(
    proposalId: string,
    decision: 'APPROVE' | 'REJECT' | 'REQUEST_CHANGES',
    reviewer: string = 'Human Reviewer',
    feedback?: string
  ): Promise<ProposalReview> {
    return this.reviewManager.reviewProposal(proposalId, decision, reviewer, feedback);
  }

  async applyApprovedProposal(
    proposalId: string,
    baselineSpec: any,
    reviewer: string = 'Human Reviewer'
  ): Promise<{
    auditRecord: RefinementAuditRecord;
    newRevisionId: string;
    resultingSpec: any;
  }> {
    const proposal = await this.store.getProposal(proposalId);
    if (!proposal) {
      throw new Error(`Proposal not found: ${proposalId}`);
    }

    const { newRevisionId, appliedSpec, operationsCount } = this.applier.applyApprovedChanges(
      proposal,
      baselineSpec,
      reviewer
    );

    // Record immutable audit trail
    const auditRecord = this.auditTracker.recordApplication(proposal, newRevisionId, reviewer);

    // Mark proposal as APPLIED
    await this.store.updateProposalStatus(proposalId, 'APPLIED', undefined, reviewer);

    return {
      auditRecord,
      newRevisionId,
      resultingSpec: appliedSpec
    };
  }

  async listProposals(): Promise<ChangeProposal[]> {
    return this.store.listProposals();
  }

  async getProposal(id: string): Promise<ChangeProposal | null> {
    return this.store.getProposal(id);
  }
}

