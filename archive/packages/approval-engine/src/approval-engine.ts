import {
  ApprovalGate,
  GateStatus,
  ApprovalDecision,
  ReviewCycle,
  GovernanceValidationError
} from '@sitespec/governance-model';
import { GateEvaluator } from './gate-evaluator.js';

export interface RecordDecisionInput {
  cycle: ReviewCycle;
  gateId: string;
  actorId: string;
  actorName: string;
  decision: 'Approve' | 'Reject' | 'Request Changes';
  rationale: string;
  contentHash: string;
}

export class ApprovalEngine {
  static recordDecision(input: RecordDecisionInput): {
    updatedCycle: ReviewCycle;
    gate: ApprovalGate;
    approved: boolean;
  } {
    const gateIndex = input.cycle.gates.findIndex((g) => g.id === input.gateId);
    if (gateIndex === -1) {
      throw new GovernanceValidationError(`Gate '${input.gateId}' not found in cycle '${input.cycle.id}'.`);
    }

    const gate = input.cycle.gates[gateIndex];

    if (!gate.assignedApproverIds.includes(input.actorId)) {
      throw new GovernanceValidationError(
        `Actor '${input.actorId}' is not an assigned approver for gate '${gate.name}'.`
      );
    }

    const decision: ApprovalDecision = {
      id: `decision_${Date.now()}_${input.actorId}`,
      gateId: gate.id,
      actorId: input.actorId,
      actorName: input.actorName,
      decision: input.decision,
      rationale: input.rationale,
      timestamp: new Date().toISOString(),
      targetContentHash: input.contentHash
    };

    // Filter out previous decision by same actor
    const existingDecisions = gate.decisions.filter((d) => d.actorId !== input.actorId);
    existingDecisions.push(decision);

    const updatedGate: ApprovalGate = {
      ...gate,
      decisions: existingDecisions
    };

    const allGatesCopy = [...input.cycle.gates];
    allGatesCopy[gateIndex] = updatedGate;

    const evaluation = GateEvaluator.evaluateGate(updatedGate, allGatesCopy);
    updatedGate.status = evaluation.status;

    allGatesCopy[gateIndex] = updatedGate;

    return {
      updatedCycle: {
        ...input.cycle,
        gates: allGatesCopy,
        updatedAt: new Date().toISOString()
      },
      gate: updatedGate,
      approved: evaluation.satisfied
    };
  }
}

