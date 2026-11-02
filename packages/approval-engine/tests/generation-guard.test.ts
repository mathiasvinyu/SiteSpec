import { describe, it, expect } from 'vitest';
import {
  ApprovalGate,
  ApprovalStrategy,
  GateStatus,
  GateType
} from '@sitespec/governance-model';
import { GenerationGuard } from '../src/generation-guard.js';

describe('GenerationGuard (US4)', () => {
  it('blocks code generation when any gate is not approved', () => {
    const gates: ApprovalGate[] = [
      {
        id: 'g1',
        gateType: GateType.ARCHITECTURE,
        name: 'Architecture Gate',
        status: GateStatus.APPROVED,
        prerequisiteGateIds: [],
        strategy: ApprovalStrategy.SINGLE_APPROVAL,
        assignedApproverIds: ['user-1'],
        decisions: [],
        blockingChangeRequestCount: 0
      },
      {
        id: 'g2',
        gateType: GateType.CONTENT,
        name: 'Content Gate',
        status: GateStatus.IN_REVIEW,
        prerequisiteGateIds: [],
        strategy: ApprovalStrategy.SINGLE_APPROVAL,
        assignedApproverIds: ['user-2'],
        decisions: [],
        blockingChangeRequestCount: 0
      }
    ];

    const res = GenerationGuard.verifyGenerationEligibility(gates);
    expect(res.eligible).toBe(false);
    expect(res.missingGates).toContain('Content Gate');
  });

  it('allows generation when all gates are approved', () => {
    const gates: ApprovalGate[] = [
      {
        id: 'g1',
        gateType: GateType.ARCHITECTURE,
        name: 'Architecture Gate',
        status: GateStatus.APPROVED,
        prerequisiteGateIds: [],
        strategy: ApprovalStrategy.SINGLE_APPROVAL,
        assignedApproverIds: ['user-1'],
        decisions: [],
        blockingChangeRequestCount: 0
      }
    ];

    const res = GenerationGuard.verifyGenerationEligibility(gates);
    expect(res.eligible).toBe(true);
    expect(res.missingGates).toHaveLength(0);
  });
});

