import {
  ReviewCycle,
  WorkflowState,
  TargetType,
  GateType,
  GateStatus,
  ApprovalStrategy,
  ApprovalGate,
  ReviewerRole,
  ReviewAssignment,
  GovernanceValidationError
} from '@sitespec/governance-model';
import { CycleStore } from './store/cycle-store.js';
import { StateMachine } from './state-machine.js';
import { SpecInvalidationGuard } from './guards/spec-invalidation.js';

export interface CreateCycleInput {
  targetType: TargetType;
  targetId: string;
  targetVersion: string;
  targetContentHash: string;
  title: string;
  description?: string;
  authorId: string;
  authorName: string;
  defaultGates?: ApprovalGate[];
}

export class ReviewWorkflowEngine {
  private store: CycleStore;

  constructor(customStore?: CycleStore) {
    this.store = customStore || new CycleStore();
  }

  async createCycle(input: CreateCycleInput): Promise<ReviewCycle> {
    const now = new Date().toISOString();
    const cycleId = `cycle_${input.targetType.toLowerCase().replace(/\s+/g, '_')}_${Date.now()}`;

    // Create default gate for target if none provided
    const defaultGate: ApprovalGate = {
      id: `gate_${Date.now()}`,
      gateType: input.targetType === TargetType.ARCHITECTURE_BLUEPRINT
        ? GateType.ARCHITECTURE
        : input.targetType === TargetType.CONTENT_MODEL_BLUEPRINT
        ? GateType.CONTENT
        : input.targetType === TargetType.DESIGN_SYSTEM_BLUEPRINT
        ? GateType.DESIGN
        : GateType.SITESPEC,
      name: `${input.targetType} Gate`,
      status: GateStatus.PENDING,
      prerequisiteGateIds: [],
      strategy: ApprovalStrategy.SINGLE_APPROVAL,
      assignedApproverIds: [],
      decisions: [],
      blockingChangeRequestCount: 0
    };

    const cycle: ReviewCycle = {
      id: cycleId,
      targetType: input.targetType,
      targetId: input.targetId,
      targetVersion: input.targetVersion,
      targetContentHash: input.targetContentHash,
      state: WorkflowState.DRAFT,
      title: input.title,
      description: input.description,
      authorId: input.authorId,
      authorName: input.authorName,
      assignments: [
        {
          id: `assign_${Date.now()}_author`,
          actorId: input.authorId,
          actorName: input.authorName,
          role: ReviewerRole.AUTHOR,
          targetType: input.targetType,
          targetId: input.targetId,
          assignedAt: now,
          assignedBy: input.authorId
        }
      ],
      gates: input.defaultGates || [defaultGate],
      createdAt: now,
      updatedAt: now
    };

    await this.store.save(cycle);
    return cycle;
  }

  async getCycle(cycleId: string): Promise<ReviewCycle | null> {
    return this.store.getById(cycleId);
  }

  async listCycles(): Promise<ReviewCycle[]> {
    return this.store.list();
  }

  async submitForReview(cycleId: string, actorId: string): Promise<ReviewCycle> {
    const cycle = await this.store.getById(cycleId);
    if (!cycle) {
      throw new GovernanceValidationError(`Review cycle '${cycleId}' not found.`);
    }

    const hasAssignedApprovers = cycle.assignments.some(
      (a) => a.role === ReviewerRole.APPROVER || a.role === ReviewerRole.ADMINISTRATOR
    );

    const nextState = StateMachine.transition(cycle.state, WorkflowState.IN_REVIEW, {
      actorId,
      hasAssignedApprovers
    });

    const updatedGates = cycle.gates.map((g) => ({
      ...g,
      status: g.status === GateStatus.PENDING ? GateStatus.IN_REVIEW : g.status
    }));

    const updatedCycle: ReviewCycle = {
      ...cycle,
      state: nextState,
      gates: updatedGates,
      updatedAt: new Date().toISOString()
    };

    await this.store.save(updatedCycle);
    return updatedCycle;
  }

  async recordChangeRequestState(cycleId: string, hasBlockers: boolean): Promise<ReviewCycle> {
    const cycle = await this.store.getById(cycleId);
    if (!cycle) {
      throw new GovernanceValidationError(`Review cycle '${cycleId}' not found.`);
    }

    if (hasBlockers && cycle.state === WorkflowState.IN_REVIEW) {
      cycle.state = WorkflowState.CHANGES_REQUESTED;
      cycle.updatedAt = new Date().toISOString();
      await this.store.save(cycle);
    }
    return cycle;
  }

  async archiveCycle(cycleId: string, actorId: string, rationale: string): Promise<ReviewCycle> {
    const cycle = await this.store.getById(cycleId);
    if (!cycle) {
      throw new GovernanceValidationError(`Review cycle '${cycleId}' not found.`);
    }

    const nextState = StateMachine.transition(cycle.state, WorkflowState.ARCHIVED, {
      actorId
    });

    const updatedCycle: ReviewCycle = {
      ...cycle,
      state: nextState,
      completedAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };

    await this.store.save(updatedCycle);
    return updatedCycle;
  }

  async checkSpecHashSync(cycleId: string, currentHash: string): Promise<ReviewCycle> {
    const cycle = await this.store.getById(cycleId);
    if (!cycle) {
      throw new GovernanceValidationError(`Review cycle '${cycleId}' not found.`);
    }

    const result = SpecInvalidationGuard.checkAndInvalidate(cycle, currentHash);
    if (result.invalidated) {
      await this.store.save(result.updatedCycle);
      return result.updatedCycle;
    }
    return cycle;
  }
}

