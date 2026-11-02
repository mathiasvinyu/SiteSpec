import { ApprovalGate, GateStatus } from '@sitespec/governance-model';

export class GenerationGuard {
  /**
   * Verifies that all sequential gates are in 'Approved' state before code generation or deployment
   */
  static verifyGenerationEligibility(gates: ApprovalGate[]): {
    eligible: boolean;
    missingGates: string[];
    reasons: string[];
  } {
    const unapproved = gates.filter((g) => g.status !== GateStatus.APPROVED);
    if (unapproved.length > 0) {
      return {
        eligible: false,
        missingGates: unapproved.map((g) => g.name),
        reasons: unapproved.map((g) => `Gate '${g.name}' is in status '${g.status}' (must be 'Approved').`)
      };
    }

    return {
      eligible: true,
      missingGates: [],
      reasons: []
    };
  }
}

