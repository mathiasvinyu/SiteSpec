import { describe, it, expect } from 'vitest';
import {
  WorkflowState,
  validateStateTransition,
  GovernanceValidationError
} from '@sitespec/governance-model';
import { StateMachine } from '../src/state-machine.js';

describe('Workflow State Machine (US1)', () => {
  it('transitions from Draft to In Review when approver is assigned', () => {
    const next = StateMachine.transition(WorkflowState.DRAFT, WorkflowState.IN_REVIEW, {
      actorId: 'author-1',
      hasAssignedApprovers: true
    });
    expect(next).toBe(WorkflowState.IN_REVIEW);
  });

  it('rejects Draft to In Review when no approver is assigned', () => {
    expect(() =>
      StateMachine.transition(WorkflowState.DRAFT, WorkflowState.IN_REVIEW, {
        actorId: 'author-1',
        hasAssignedApprovers: false
      })
    ).toThrow(GovernanceValidationError);
  });

  it('supports In Review -> Changes Requested -> In Review lifecycle', () => {
    let state = StateMachine.transition(WorkflowState.IN_REVIEW, WorkflowState.CHANGES_REQUESTED, {
      actorId: 'reviewer-1'
    });
    expect(state).toBe(WorkflowState.CHANGES_REQUESTED);

    state = StateMachine.transition(state, WorkflowState.IN_REVIEW, {
      actorId: 'author-1',
      hasAssignedApprovers: true
    });
    expect(state).toBe(WorkflowState.IN_REVIEW);
  });

  it('blocks In Review -> Approved when open blocking changes exist', () => {
    expect(() =>
      StateMachine.transition(WorkflowState.IN_REVIEW, WorkflowState.APPROVED, {
        actorId: 'approver-1',
        hasBlockingChanges: true
      })
    ).toThrow(/Open blocking change requests/);
  });

  it('transitions to Approved when all blockers resolved', () => {
    const state = StateMachine.transition(WorkflowState.IN_REVIEW, WorkflowState.APPROVED, {
      actorId: 'approver-1',
      hasBlockingChanges: false
    });
    expect(state).toBe(WorkflowState.APPROVED);
  });

  it('allows archiving from Approved or Draft', () => {
    expect(
      StateMachine.transition(WorkflowState.APPROVED, WorkflowState.ARCHIVED, {
        actorId: 'admin-1'
      })
    ).toBe(WorkflowState.ARCHIVED);

    expect(
      StateMachine.transition(WorkflowState.DRAFT, WorkflowState.ARCHIVED, {
        actorId: 'admin-1'
      })
    ).toBe(WorkflowState.ARCHIVED);
  });
});

