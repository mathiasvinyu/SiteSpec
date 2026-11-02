import {
  ReviewCycle,
  WorkflowState,
  TargetType,
  GateType,
  GateStatus,
  ApprovalStrategy,
  ApprovalGate,
  ReviewerRole,
  ReviewAssignment
} from '@sitespec/governance-model';

export class SpecInvalidationGuard {
  /**
   * Checks if underlying content hash changed mid-review
   */
  static checkAndInvalidate(
    cycle: ReviewCycle,
    currentContentHash: string
  ): { invalidated: boolean; updatedCycle: ReviewCycle; reason?: string } {
    if (cycle.targetContentHash === currentContentHash) {
      return { invalidated: false, updatedCycle: cycle };
    }

    // Hash changed mid-cycle! Invalidate open approvals and reset to Changes Requested
    const updatedGates: ApprovalGate[] = cycle.gates.map((gate) => ({
      ...gate,
      status: GateStatus.CHANGES_REQUESTED,
      decisions: [] // Invalidate previous decisions
    }));

    const updatedCycle: ReviewCycle = {
      ...cycle,
      targetContentHash: currentContentHash,
      state: WorkflowState.CHANGES_REQUESTED,
      gates: updatedGates,
      updatedAt: new Date().toISOString()
    };

    return {
      invalidated: true,
      updatedCycle,
      reason: `Underlying specification hash changed from ${cycle.targetContentHash} to ${currentContentHash}. Active approvals have been invalidated.`
    };
  }
}

