import {
  ApprovalGate,
  ApprovalStrategy,
  GateStatus,
  ApprovalDecision
} from '@sitespec/governance-model';

export class ApprovalStrategyEvaluator {
  static evaluate(gate: ApprovalGate): { satisfied: boolean; missingApprovals: string[] } {
    const approvals = gate.decisions.filter((d) => d.decision === 'Approve');
    const approverIds = approvals.map((d) => d.actorId);

    // If any decision is 'Reject', gate cannot be satisfied
    if (gate.decisions.some((d) => d.decision === 'Reject')) {
      return { satisfied: false, missingApprovals: ['Gate has been Rejected.'] };
    }

    switch (gate.strategy) {
      case ApprovalStrategy.SINGLE_APPROVAL: {
        const satisfied = approvals.length >= 1;
        return {
          satisfied,
          missingApprovals: satisfied ? [] : ['Requires at least 1 approval.']
        };
      }

      case ApprovalStrategy.MULTI_APPROVAL: {
        const missing = gate.assignedApproverIds.filter((id) => !approverIds.includes(id));
        return {
          satisfied: missing.length === 0 && gate.assignedApproverIds.length > 0,
          missingApprovals: missing
        };
      }

      case ApprovalStrategy.MAJORITY_APPROVAL: {
        const total = gate.assignedApproverIds.length;
        const required = Math.floor(total / 2) + 1;
        const satisfied = approvals.length >= required;
        return {
          satisfied,
          missingApprovals: satisfied ? [] : [`Requires ${required} approvals (current: ${approvals.length}).`]
        };
      }

      case ApprovalStrategy.MANDATORY_APPROVER: {
        const mandatory = gate.mandatoryApproverIds || [];
        const missing = mandatory.filter((id) => !approverIds.includes(id));
        return {
          satisfied: missing.length === 0 && mandatory.length > 0,
          missingApprovals: missing
        };
      }

      default:
        return { satisfied: false, missingApprovals: ['Unknown strategy.'] };
    }
  }
}

