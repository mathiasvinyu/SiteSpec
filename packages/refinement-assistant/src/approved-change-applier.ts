import type { ChangeProposal } from '@sitespec/change-planner';
import { generateVirtualSpec } from './virtual-spec.js';

export interface ApplyResult {
  newRevisionId: string;
  appliedSpec: any;
  operationsCount: number;
}

/**
 * ApprovedChangeApplier enforces the constitutional gate:
 * A proposal should never apply itself. Only an explicitly approved proposal
 * is permitted to mutate specifications and commit a new revision.
 */
export class ApprovedChangeApplier {
  applyApprovedChanges(
    proposal: ChangeProposal,
    baselineSpec: any,
    reviewer: string
  ): ApplyResult {
    if (proposal.status !== 'APPROVED') {
      throw new Error(
        `CONSTITUTIONAL VIOLATION: Cannot apply proposal ${proposal.id} with status "${proposal.status}". Explicit human approval is mandatory.`
      );
    }

    // Apply operations onto baseline spec to create resulting spec
    const resultingSpec = generateVirtualSpec(baselineSpec, proposal.proposedOperations);

    // Increment revision
    const currentVersion = baselineSpec.version || '1.0.0';
    const versionParts = currentVersion.split('.').map((n: string) => parseInt(n, 10) || 0);
    const newVersion = `${versionParts[0]}.${versionParts[1] + 1}.0`;
    resultingSpec.version = newVersion;

    return {
      newRevisionId: `rev_${newVersion}`,
      appliedSpec: resultingSpec,
      operationsCount: proposal.proposedOperations.length
    };
  }
}

