import {
  ReviewCycle,
  ReviewAssignment,
  ReviewerRole,
  TargetType,
  GovernanceValidationError
} from '@sitespec/governance-model';

export interface AssignInput {
  actorId: string;
  actorName: string;
  role: ReviewerRole;
  targetType: TargetType;
  targetId: string;
  isMandatory?: boolean;
  assignedBy: string;
}

export class AssignmentManager {
  static assignStakeholder(cycle: ReviewCycle, input: AssignInput): ReviewCycle {
    // If stakeholder already assigned to role, update
    const existingIndex = cycle.assignments.findIndex(
      (a) => a.actorId === input.actorId && a.targetId === input.targetId
    );

    const assignment: ReviewAssignment = {
      id: existingIndex >= 0 ? cycle.assignments[existingIndex].id : `assign_${Date.now()}_${input.actorId}`,
      actorId: input.actorId,
      actorName: input.actorName,
      role: input.role,
      targetType: input.targetType,
      targetId: input.targetId,
      isMandatory: input.isMandatory,
      assignedAt: new Date().toISOString(),
      assignedBy: input.assignedBy
    };

    const updatedAssignments = [...cycle.assignments];
    if (existingIndex >= 0) {
      updatedAssignments[existingIndex] = assignment;
    } else {
      updatedAssignments.push(assignment);
    }

    // Also update assignedApproverIds in gates if role is Approver
    const updatedGates = cycle.gates.map((g) => {
      if (input.role === ReviewerRole.APPROVER) {
        const approvers = new Set(g.assignedApproverIds);
        approvers.add(input.actorId);
        return {
          ...g,
          assignedApproverIds: Array.from(approvers)
        };
      }
      return g;
    });

    return {
      ...cycle,
      assignments: updatedAssignments,
      gates: updatedGates,
      updatedAt: new Date().toISOString()
    };
  }

  static removeStakeholder(
    cycle: ReviewCycle,
    actorIdToRemove: string,
    removedBy: string,
    rationale: string
  ): ReviewCycle {
    if (!rationale) {
      throw new GovernanceValidationError('A rationale must be provided when removing an assigned reviewer.');
    }

    const filteredAssignments = cycle.assignments.filter((a) => a.actorId !== actorIdToRemove);
    const updatedGates = cycle.gates.map((g) => ({
      ...g,
      assignedApproverIds: g.assignedApproverIds.filter((id) => id !== actorIdToRemove)
    }));

    return {
      ...cycle,
      assignments: filteredAssignments,
      gates: updatedGates,
      updatedAt: new Date().toISOString()
    };
  }
}

