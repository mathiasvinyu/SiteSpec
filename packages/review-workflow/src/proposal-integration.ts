import {
  ReviewCycle,
  TargetType,
  GateType,
  GateStatus,
  ApprovalStrategy,
  WorkflowState,
  ApprovalGate
} from '@sitespec/governance-model';

export interface ChangeProposalLike {
  id: string;
  userPrompt: string;
  proposedOperations: any[];
  impactReport?: any;
  diffSummary?: any;
}

export class ProposalIntegration {
  /**
   * Adapts an AI Refinement ChangeProposal into a reviewable governance cycle
   */
  static wrapProposalInReviewCycle(
    proposal: ChangeProposalLike,
    authorId: string,
    authorName: string
  ): ReviewCycle {
    const now = new Date().toISOString();
    const cycleId = `cycle_proposal_${proposal.id}`;

    const gate: ApprovalGate = {
      id: `gate_${proposal.id}`,
      gateType: GateType.SITESPEC,
      name: 'Change Proposal Gate',
      status: GateStatus.PENDING,
      prerequisiteGateIds: [],
      strategy: ApprovalStrategy.SINGLE_APPROVAL,
      assignedApproverIds: [],
      decisions: [],
      blockingChangeRequestCount: 0
    };

    return {
      id: cycleId,
      targetType: TargetType.CHANGE_PROPOSAL,
      targetId: proposal.id,
      targetVersion: 'proposal-v1',
      targetContentHash: `hash_prop_${proposal.id}`,
      state: WorkflowState.DRAFT,
      title: `AI Proposal Review: ${proposal.userPrompt.substring(0, 50)}`,
      description: `Review for proposed operations (${proposal.proposedOperations.length} items)`,
      authorId,
      authorName,
      assignments: [],
      gates: [gate],
      createdAt: now,
      updatedAt: now
    };
  }

  /**
   * Asserts whether a proposal is approved and eligible for applying to canonical specification
   */
  static isEligibleToApply(cycle: ReviewCycle): boolean {
    if (cycle.targetType !== TargetType.CHANGE_PROPOSAL) return false;
    return cycle.state === WorkflowState.APPROVED && cycle.gates.every((g) => g.status === GateStatus.APPROVED);
  }
}

