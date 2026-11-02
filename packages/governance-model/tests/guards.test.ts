import { describe, it, expect } from 'vitest';
import {
  WorkflowState,
  ReviewerRole,
  TargetType,
  GateStatus,
  ApprovalStrategy,
  GateType,
  validateStateTransition,
  validateGatePrerequisites,
  isActionPermitted,
  GovernanceValidationError,
  ReviewCycleSchema
} from '../src/index.js';

describe('Governance Model & Guards', () => {
  it('validates legal workflow state transitions', () => {
    expect(() =>
      validateStateTransition(WorkflowState.DRAFT, WorkflowState.IN_REVIEW, { hasAssignedApprovers: true })
    ).not.toThrow();

    expect(() =>
      validateStateTransition(WorkflowState.IN_REVIEW, WorkflowState.CHANGES_REQUESTED)
    ).not.toThrow();

    expect(() =>
      validateStateTransition(WorkflowState.CHANGES_REQUESTED, WorkflowState.IN_REVIEW)
    ).not.toThrow();

    expect(() =>
      validateStateTransition(WorkflowState.IN_REVIEW, WorkflowState.APPROVED, { hasBlockingChanges: false })
    ).not.toThrow();
  });

  it('rejects illegal workflow state transitions', () => {
    expect(() =>
      validateStateTransition(WorkflowState.DRAFT, WorkflowState.APPROVED)
    ).toThrow(GovernanceValidationError);

    expect(() =>
      validateStateTransition(WorkflowState.ARCHIVED, WorkflowState.DRAFT)
    ).toThrow(GovernanceValidationError);
  });

  it('enforces transition guards (assigned approvers, blocking changes)', () => {
    // Draft to In Review requires assigned approvers
    expect(() =>
      validateStateTransition(WorkflowState.DRAFT, WorkflowState.IN_REVIEW, { hasAssignedApprovers: false })
    ).toThrow(/At least one Approver must be assigned/);

    // In Review to Approved blocked by open changes
    expect(() =>
      validateStateTransition(WorkflowState.IN_REVIEW, WorkflowState.APPROVED, { hasBlockingChanges: true })
    ).toThrow(/Open blocking change requests/);
  });

  it('validates sequential approval gate prerequisites', () => {
    const archGate = {
      id: 'gate-arch',
      gateType: GateType.ARCHITECTURE,
      name: 'Architecture Gate',
      status: GateStatus.APPROVED,
      prerequisiteGateIds: [],
      strategy: ApprovalStrategy.SINGLE_APPROVAL,
      assignedApproverIds: ['user-1'],
      decisions: [],
      blockingChangeRequestCount: 0
    };

    const contentGate = {
      id: 'gate-content',
      gateType: GateType.CONTENT,
      name: 'Content Gate',
      status: GateStatus.PENDING,
      prerequisiteGateIds: ['gate-arch'],
      strategy: ApprovalStrategy.SINGLE_APPROVAL,
      assignedApproverIds: ['user-2'],
      decisions: [],
      blockingChangeRequestCount: 0
    };

    expect(() => validateGatePrerequisites(contentGate, [archGate, contentGate])).not.toThrow();

    // If archGate is not approved, contentGate cannot proceed
    archGate.status = GateStatus.IN_REVIEW;
    expect(() => validateGatePrerequisites(contentGate, [archGate, contentGate])).toThrow(
      /Prerequisite gate 'Architecture Gate' is not Approved/
    );
  });

  it('enforces role capability matrix', () => {
    expect(isActionPermitted(ReviewerRole.AUTHOR, 'SUBMIT_FOR_REVIEW')).toBe(true);
    expect(isActionPermitted(ReviewerRole.AUTHOR, 'APPROVE_GATE')).toBe(false);

    expect(isActionPermitted(ReviewerRole.REVIEWER, 'REQUEST_CHANGES')).toBe(true);
    expect(isActionPermitted(ReviewerRole.REVIEWER, 'APPROVE_GATE')).toBe(false);

    expect(isActionPermitted(ReviewerRole.APPROVER, 'APPROVE_GATE')).toBe(true);
    expect(isActionPermitted(ReviewerRole.APPROVER, 'REJECT_GATE')).toBe(true);

    expect(isActionPermitted(ReviewerRole.OBSERVER, 'ADD_COMMENT')).toBe(false);
    expect(isActionPermitted(ReviewerRole.OBSERVER, 'APPROVE_GATE')).toBe(false);

    expect(isActionPermitted(ReviewerRole.ADMINISTRATOR, 'OVERRIDE_DEADLOCK')).toBe(true);
  });

  it('validates ReviewCycle schema compliance', () => {
    const now = new Date().toISOString();
    const cycle = {
      id: 'cycle-123',
      targetType: TargetType.ARCHITECTURE_BLUEPRINT,
      targetId: 'arch-bp-1',
      targetVersion: '1.0.0',
      targetContentHash: 'hash-abc',
      state: WorkflowState.DRAFT,
      title: 'Initial Architecture Review',
      authorId: 'auth-1',
      authorName: 'Alex Author',
      assignments: [
        {
          id: 'assign-1',
          actorId: 'appr-1',
          actorName: 'Pat Approver',
          role: ReviewerRole.APPROVER,
          targetType: TargetType.ARCHITECTURE_BLUEPRINT,
          targetId: 'arch-bp-1',
          assignedAt: now,
          assignedBy: 'auth-1'
        }
      ],
      gates: [],
      createdAt: now,
      updatedAt: now
    };

    expect(() => ReviewCycleSchema.parse(cycle)).not.toThrow();
  });
});

