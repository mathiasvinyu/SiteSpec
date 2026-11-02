import type { ChangeProposal, ProposalReview } from '@sitespec/change-planner';
import type { IProposalStore } from './types.js';

export class ReviewManager {
  private store: IProposalStore;

  constructor(store: IProposalStore) {
    this.store = store;
  }

  async reviewProposal(
    proposalId: string,
    decision: 'APPROVE' | 'REJECT' | 'REQUEST_CHANGES',
    reviewer: string = 'Human Reviewer',
    feedback?: string
  ): Promise<ProposalReview> {
    const proposal = await this.store.getProposal(proposalId);
    if (!proposal) {
      throw new Error(`Proposal not found: ${proposalId}`);
    }

    let nextStatus: ChangeProposal['status'];
    if (decision === 'APPROVE') nextStatus = 'APPROVED';
    else if (decision === 'REJECT') nextStatus = 'REJECTED';
    else nextStatus = 'DRAFT'; // change requested puts back to draft for refinement

    const updated = await this.store.updateProposalStatus(proposalId, nextStatus, feedback, reviewer);
    return updated.review!;
  }
}

