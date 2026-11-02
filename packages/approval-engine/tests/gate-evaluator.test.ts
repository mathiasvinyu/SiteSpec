import { describe, it, expect } from 'vitest';
import {
  ApprovalGate,
  ApprovalStrategy,
  GateStatus,
  GateType
} from '@sitespec/governance-model';
import { GateEvaluator } from '../src/gate-evaluator.js';

describe('Sequential Gate Evaluator (US4)', () => {
  it('locks downstream gate until prerequisite is approved', () => {
    const archGate: ApprovalGate = {
      id: 'gate-arch',
      gateType: GateType.ARCHITECTURE,
      name: 'Architecture Gate',
      status: GateStatus.IN_REVIEW,
      prerequisiteGateIds: [],
      strategy: ApprovalStrategy.SINGLE_APPROVAL,
      assignedApproverIds: ['user-1'],
      decisions: [],
      blockingChangeRequestCount: 0
    };

    const contentGate: ApprovalGate = {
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

    const evalLocked = GateEvaluator.evaluateGate(contentGate, [archGate, contentGate]);
    expect(evalLocked.status).toBe(GateStatus.LOCKED);
    expect(evalLocked.satisfied).toBe(false);

    // Now approve archGate
    archGate.status = GateStatus.APPROVED;
    const evalUnlocked = GateEvaluator.evaluateGate(contentGate, [archGate, contentGate]);
    expect(evalUnlocked.status).toBe(GateStatus.IN_REVIEW);
  });
});

