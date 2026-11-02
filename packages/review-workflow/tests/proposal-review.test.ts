import { describe, it, expect } from 'vitest';
import { ProposalIntegration } from '../src/proposal-integration.js';
import {
  TargetType,
  WorkflowState,
  GateStatus
} from '@sitespec/governance-model';

describe('AI Refinement Proposal Governance (US5)', () => {
  const mockProposal = {
    id: 'prop-careers-1',
    userPrompt: 'Add careers page and recruitment FAQ',
    proposedOperations: [
      { target: 'architecture', action: 'add_route', payload: { path: '/careers' } }
    ]
  };

  it('wraps AI proposal in review cycle', () => {
    const cycle = ProposalIntegration.wrapProposalInReviewCycle(mockProposal, 'user-1', 'User One');
    expect(cycle.targetType).toBe(TargetType.CHANGE_PROPOSAL);
    expect(cycle.targetId).toBe('prop-careers-1');
    expect(cycle.state).toBe(WorkflowState.DRAFT);
    expect(cycle.gates).toHaveLength(1);
  });

  it('blocks unapproved proposals from applying', () => {
    const cycle = ProposalIntegration.wrapProposalInReviewCycle(mockProposal, 'user-1', 'User One');
    expect(ProposalIntegration.isEligibleToApply(cycle)).toBe(false);

    // After approval
    cycle.state = WorkflowState.APPROVED;
    cycle.gates[0].status = GateStatus.APPROVED;
    expect(ProposalIntegration.isEligibleToApply(cycle)).toBe(true);
  });
});

