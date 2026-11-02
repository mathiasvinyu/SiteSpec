import type { ChangeProposal, ProposalDiffSummary } from '@sitespec/change-planner';
import { generateVirtualSpec } from './virtual-spec.js';

export class DiffBridge {
  computeProposalDiff(baselineSpec: any, proposal: ChangeProposal): ProposalDiffSummary {
    const virtualSpec = generateVirtualSpec(baselineSpec, proposal.proposedOperations);

    let addedCount = 0;
    let modifiedCount = 0;
    let removedCount = 0;
    let movedCount = 0;
    let renamedCount = 0;

    for (const op of proposal.proposedOperations) {
      if (op.action === 'add') addedCount++;
      else if (op.action === 'modify') modifiedCount++;
      else if (op.action === 'remove') removedCount++;
      else if (op.action === 'move') movedCount++;
      else if (op.action === 'rename') renamedCount++;
    }

    const summaryParts: string[] = [];
    if (addedCount > 0) summaryParts.push(`+${addedCount} added`);
    if (modifiedCount > 0) summaryParts.push(`~${modifiedCount} modified`);
    if (removedCount > 0) summaryParts.push(`-${removedCount} removed`);

    return {
      changeSetId: `diff_${proposal.id}`,
      addedCount,
      modifiedCount,
      removedCount,
      movedCount,
      renamedCount,
      summaryText: summaryParts.length > 0 ? summaryParts.join(', ') : 'No structural diff'
    };
  }
}

