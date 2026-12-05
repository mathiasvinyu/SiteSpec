import {
  ApprovalGate,
  GateStatus,
  validateGatePrerequisites,
  GovernanceValidationError
} from '@sitespec/governance-model';
import { ApprovalStrategyEvaluator } from './strategies.js';

export class GateEvaluator {
  static evaluateGate(
    gate: ApprovalGate,
    allGates: ApprovalGate[]
  ): { status: GateStatus; satisfied: boolean; missingApprovals: string[] } {
    // 1. Check prerequisites first
    try {
      validateGatePrerequisites(gate, allGates);
    } catch (err: any) {
      return {
        status: GateStatus.LOCKED,
        satisfied: false,
        missingApprovals: [err.message]
      };
    }

    // 2. Check blocking change requests
    if (gate.blockingChangeRequestCount > 0) {
      return {
        status: GateStatus.CHANGES_REQUESTED,
        satisfied: false,
        missingApprovals: [`Blocked by ${gate.blockingChangeRequestCount} unresolved change requests.`]
      };
    }

    // 3. Evaluate approval strategy
    const result = ApprovalStrategyEvaluator.evaluate(gate);
    if (result.satisfied) {
      return {
        status: GateStatus.APPROVED,
        satisfied: true,
        missingApprovals: []
      };
    }

    return {
      status: GateStatus.IN_REVIEW,
      satisfied: false,
      missingApprovals: result.missingApprovals
    };
  }
}

