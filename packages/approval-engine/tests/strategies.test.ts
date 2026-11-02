import { describe, it, expect } from 'vitest';
import {
  ApprovalGate,
  ApprovalStrategy,
  GateStatus,
  GateType
} from '@sitespec/governance-model';
import { ApprovalStrategyEvaluator } from '../src/strategies.js';

describe('Approval Strategies (US7)', () => {
  const baseGate: ApprovalGate = {
    id: 'g1',
    gateType: GateType.ARCHITECTURE,
    name: 'Arch Gate',
    status: GateStatus.IN_REVIEW,
    prerequisiteGateIds: [],
    strategy: ApprovalStrategy.SINGLE_APPROVAL,
    assignedApproverIds: ['appr-1', 'appr-2', 'appr-3'],
    decisions: [],
    blockingChangeRequestCount: 0
  };

  it('evaluates Single Approval', () => {
    const gate: ApprovalGate = {
      ...baseGate,
      strategy: ApprovalStrategy.SINGLE_APPROVAL,
      decisions: [
        {
          id: 'd1',
          gateId: 'g1',
          actorId: 'appr-1',
          actorName: 'Pat',
          decision: 'Approve',
          rationale: 'Looks good',
          timestamp: new Date().toISOString(),
          targetContentHash: 'h1'
        }
      ]
    };

    const res = ApprovalStrategyEvaluator.evaluate(gate);
    expect(res.satisfied).toBe(true);
  });

  it('evaluates Multi Approval (all assigned must approve)', () => {
    const gate: ApprovalGate = {
      ...baseGate,
      strategy: ApprovalStrategy.MULTI_APPROVAL,
      decisions: [
        {
          id: 'd1',
          gateId: 'g1',
          actorId: 'appr-1',
          actorName: 'Pat',
          decision: 'Approve',
          rationale: 'Looks good',
          timestamp: new Date().toISOString(),
          targetContentHash: 'h1'
        }
      ]
    };

    let res = ApprovalStrategyEvaluator.evaluate(gate);
    expect(res.satisfied).toBe(false);
    expect(res.missingApprovals).toEqual(['appr-2', 'appr-3']);

    // Add remaining
    gate.decisions.push(
      {
        id: 'd2',
        gateId: 'g1',
        actorId: 'appr-2',
        actorName: 'Sam',
        decision: 'Approve',
        rationale: 'Fine',
        timestamp: new Date().toISOString(),
        targetContentHash: 'h1'
      },
      {
        id: 'd3',
        gateId: 'g1',
        actorId: 'appr-3',
        actorName: 'Alex',
        decision: 'Approve',
        rationale: 'Fine',
        timestamp: new Date().toISOString(),
        targetContentHash: 'h1'
      }
    );

    res = ApprovalStrategyEvaluator.evaluate(gate);
    expect(res.satisfied).toBe(true);
  });

  it('evaluates Majority Approval (> 50%)', () => {
    const gate: ApprovalGate = {
      ...baseGate,
      strategy: ApprovalStrategy.MAJORITY_APPROVAL,
      decisions: [
        {
          id: 'd1',
          gateId: 'g1',
          actorId: 'appr-1',
          actorName: 'Pat',
          decision: 'Approve',
          rationale: 'Looks good',
          timestamp: new Date().toISOString(),
          targetContentHash: 'h1'
        }
      ]
    };

    // 1 of 3 -> Not majority
    let res = ApprovalStrategyEvaluator.evaluate(gate);
    expect(res.satisfied).toBe(false);

    // 2 of 3 -> Majority
    gate.decisions.push({
      id: 'd2',
      gateId: 'g1',
      actorId: 'appr-2',
      actorName: 'Sam',
      decision: 'Approve',
      rationale: 'Fine',
      timestamp: new Date().toISOString(),
      targetContentHash: 'h1'
    });

    res = ApprovalStrategyEvaluator.evaluate(gate);
    expect(res.satisfied).toBe(true);
  });

  it('evaluates Mandatory Approver', () => {
    const gate: ApprovalGate = {
      ...baseGate,
      strategy: ApprovalStrategy.MANDATORY_APPROVER,
      mandatoryApproverIds: ['lead-architect'],
      decisions: [
        {
          id: 'd1',
          gateId: 'g1',
          actorId: 'appr-1',
          actorName: 'Pat',
          decision: 'Approve',
          rationale: 'Looks good',
          timestamp: new Date().toISOString(),
          targetContentHash: 'h1'
        }
      ]
    };

    let res = ApprovalStrategyEvaluator.evaluate(gate);
    expect(res.satisfied).toBe(false);
    expect(res.missingApprovals).toContain('lead-architect');

    gate.decisions.push({
      id: 'd2',
      gateId: 'g1',
      actorId: 'lead-architect',
      actorName: 'Lead Architect',
      decision: 'Approve',
      rationale: 'Architecture approved',
      timestamp: new Date().toISOString(),
      targetContentHash: 'h1'
    });

    res = ApprovalStrategyEvaluator.evaluate(gate);
    expect(res.satisfied).toBe(true);
  });
});

