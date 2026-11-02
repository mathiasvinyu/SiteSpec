import {
  WorkflowState,
  validateStateTransition,
  GovernanceValidationError
} from '@sitespec/governance-model';

export interface TransitionOptions {
  actorId: string;
  hasBlockingChanges?: boolean;
  hasAssignedApprovers?: boolean;
}

export class StateMachine {
  static transition(
    currentState: WorkflowState,
    targetState: WorkflowState,
    options?: TransitionOptions
  ): WorkflowState {
    validateStateTransition(currentState, targetState, {
      hasBlockingChanges: options?.hasBlockingChanges,
      hasAssignedApprovers: options?.hasAssignedApprovers
    });
    return targetState;
  }
}

