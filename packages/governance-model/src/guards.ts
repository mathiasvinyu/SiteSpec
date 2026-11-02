import { WorkflowState, ReviewerRole, TargetType, GateStatus } from './enums.js';
import { ReviewCycle, ApprovalGate } from './schemas.js';

export class GovernanceValidationError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'GovernanceValidationError';
  }
}

/**
 * Valid allowed direct transitions in the state machine
 */
export const ALLOWED_STATE_TRANSITIONS: Record<WorkflowState, WorkflowState[]> = {
  [WorkflowState.DRAFT]: [WorkflowState.IN_REVIEW, WorkflowState.ARCHIVED],
  [WorkflowState.IN_REVIEW]: [
    WorkflowState.CHANGES_REQUESTED,
    WorkflowState.APPROVED,
    WorkflowState.REJECTED,
    WorkflowState.DRAFT // on reset / recall
  ],
  [WorkflowState.CHANGES_REQUESTED]: [
    WorkflowState.IN_REVIEW,
    WorkflowState.DRAFT,
    WorkflowState.REJECTED
  ],
  [WorkflowState.APPROVED]: [
    WorkflowState.ARCHIVED,
    WorkflowState.CHANGES_REQUESTED // on mid-review invalidation
  ],
  [WorkflowState.REJECTED]: [
    WorkflowState.ARCHIVED,
    WorkflowState.DRAFT // revision reboot
  ],
  [WorkflowState.ARCHIVED]: [] // Terminal state
};

/**
 * Validates whether moving from currentState to nextState is permitted
 */
export function validateStateTransition(
  currentState: WorkflowState,
  nextState: WorkflowState,
  options?: { hasBlockingChanges?: boolean; hasAssignedApprovers?: boolean }
): void {
  const allowed = ALLOWED_STATE_TRANSITIONS[currentState] || [];
  if (!allowed.includes(nextState)) {
    throw new GovernanceValidationError(
      `Illegal transition from '${currentState}' to '${nextState}'. Allowed: [${allowed.join(', ')}]`
    );
  }

  // Guard: Cannot move from Draft to In Review without assigned approver
  if (currentState === WorkflowState.DRAFT && nextState === WorkflowState.IN_REVIEW) {
    if (options?.hasAssignedApprovers === false) {
      throw new GovernanceValidationError(
        `Cannot transition to 'In Review': At least one Approver must be assigned.`
      );
    }
  }

  // Guard: Cannot transition to Approved if blocking change requests exist
  if (nextState === WorkflowState.APPROVED && options?.hasBlockingChanges === true) {
    throw new GovernanceValidationError(
      `Cannot transition to 'Approved': Open blocking change requests must be resolved first.`
    );
  }
}

/**
 * Validates sequential gate progression: a gate cannot be opened/approved unless all prerequisites are approved
 */
export function validateGatePrerequisites(gate: ApprovalGate, allGates: ApprovalGate[]): void {
  for (const prereqId of gate.prerequisiteGateIds) {
    const prereqGate = allGates.find((g) => g.id === prereqId);
    if (!prereqGate) {
      throw new GovernanceValidationError(
        `Gate '${gate.name}' references non-existent prerequisite gate ID '${prereqId}'.`
      );
    }
    if (prereqGate.status !== GateStatus.APPROVED) {
      throw new GovernanceValidationError(
        `Gate '${gate.name}' cannot proceed: Prerequisite gate '${prereqGate.name}' is not Approved (current: '${prereqGate.status}').`
      );
    }
  }
}

