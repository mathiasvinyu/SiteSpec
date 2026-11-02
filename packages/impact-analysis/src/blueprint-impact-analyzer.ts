import type { BlueprintImpactReport, BlueprintStatus } from './types.js';
import { evaluateOperationImpacts } from './rules/operation-rules.js';

export interface ProposalLike {
  id: string;
  baselineRevisionId: string;
  proposedOperations: {
    id: string;
    target: string;
    action: string;
    payload: any;
  }[];
}

export class BlueprintImpactAnalyzer {
  analyzeProposalImpact(proposal: ProposalLike, baselineSpec?: any): BlueprintImpactReport {
    const operations = proposal.proposedOperations || [];

    let archChanges = 0;
    let contentChanges = 0;
    let designChanges = 0;
    let businessChanges = 0;

    let pagesAdded = 0;
    let pagesModified = 0;
    let pagesRemoved = 0;
    let entitiesAdded = 0;
    let entitiesModified = 0;
    let entitiesRemoved = 0;
    let tokensModified = 0;

    for (const op of operations) {
      const target = op.target.toLowerCase();
      const action = op.action.toLowerCase();

      if (target.includes('architecture')) {
        archChanges++;
        if (target.includes('pages')) {
          if (action === 'add') pagesAdded++;
          else if (action === 'modify') pagesModified++;
          else if (action === 'remove') pagesRemoved++;
        }
      } else if (target.includes('contentmodel')) {
        contentChanges++;
        if (target.includes('entities')) {
          if (action === 'add') entitiesAdded++;
          else if (action === 'modify') entitiesModified++;
          else if (action === 'remove') entitiesRemoved++;
        }
      } else if (target.includes('designsystem')) {
        designChanges++;
        tokensModified++;
      } else if (target.includes('businessprofile')) {
        businessChanges++;
      }
    }

    const downstreamImpacts = evaluateOperationImpacts(operations);
    const hasBreakingChanges = downstreamImpacts.some(item => item.breaking);

    const makeStatus = (count: number, domain: string): BlueprintStatus => ({
      state: count > 0 ? 'MODIFIED' : 'UNCHANGED',
      changeCount: count,
      summary: count > 0 ? `${count} operational changes applied to ${domain}` : `No changes to ${domain}`
    });

    const totalOps = operations.length;

    return {
      proposalId: proposal.id,
      baselineRevisionId: proposal.baselineRevisionId,
      blueprints: {
        businessProfile: makeStatus(businessChanges, 'Business Profile'),
        architecture: makeStatus(archChanges, 'Architecture Blueprint'),
        contentModel: makeStatus(contentChanges, 'Content Model Blueprint'),
        designSystem: makeStatus(designChanges, 'Design System Blueprint'),
        siteSpec: {
          state: totalOps > 0 ? 'MODIFIED' : 'UNCHANGED',
          changeCount: totalOps,
          summary: `${totalOps} total specification changes staged.`
        }
      },
      siteSpecDelta: {
        pagesAdded,
        pagesModified,
        pagesRemoved,
        entitiesAdded,
        entitiesModified,
        entitiesRemoved,
        tokensModified
      },
      downstreamImpacts,
      hasBreakingChanges
    };
  }
}

