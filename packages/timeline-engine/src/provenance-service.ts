import { DecisionProvenance } from './schemas.js';

export interface DecisionSourceStore {
  getAuditTrail?(): Promise<any[]>;
  getComments?(): Promise<any[]>;
  getProposals?(): Promise<any[]>;
  getReviewCycles?(): Promise<any[]>;
}

export class DecisionProvenanceService {
  private store: DecisionSourceStore;

  constructor(store: DecisionSourceStore) {
    this.store = store;
  }

  async getProvenanceForElement(elementPath: string): Promise<DecisionProvenance | null> {
    const audits = (await this.store.getAuditTrail?.()) || [];
    const comments = (await this.store.getComments?.()) || [];
    const proposals = (await this.store.getProposals?.()) || [];
    const cycles = (await this.store.getReviewCycles?.()) || [];

    // Filter audits that touched this element path
    const matchingAudits = audits.filter(
      (a) => a.elementPath === elementPath || (a.metadata && a.metadata.elementPath === elementPath)
    );

    // Filter comments on this element
    const matchingComments = comments.filter((c) => c.elementPath === elementPath);

    // Look for proposal that proposed this path
    let originatingPrompt: string | undefined;
    let changeRationale: string | undefined;
    let proposedAction: string | undefined;

    for (const prop of proposals) {
      const ops = prop.proposedOperations || [];
      const op = ops.find(
        (o: any) => o.payload && (o.payload.path === elementPath || o.payload.elementPath === elementPath)
      );
      if (op) {
        originatingPrompt = prop.userPrompt;
        changeRationale = op.rationale || prop.impactReport?.summary;
        proposedAction = op.action;
        break;
      }
    }

    // Identify approvers from review cycles
    const reviewedBy: DecisionProvenance['reviewedBy'] = [];
    let approvedGate: DecisionProvenance['approvedGate'] = undefined;

    for (const cycle of cycles) {
      for (const gate of cycle.gates || []) {
        for (const decision of gate.decisions || []) {
          reviewedBy.push({
            actorName: decision.actorName,
            role: 'Approver',
            decision: decision.decision,
            timestamp: decision.timestamp,
            rationale: decision.rationale
          });

          if (decision.decision === 'Approve') {
            approvedGate = {
              gateName: gate.name,
              approvedAt: decision.timestamp,
              approvedBy: decision.actorName,
              strategy: gate.strategy
            };
          }
        }
      }
    }

    return {
      elementPath,
      originatingPrompt,
      changeRationale,
      proposedAction,
      reviewedBy,
      relatedComments: matchingComments.map((c) => ({
        id: c.id,
        authorName: c.authorName,
        type: c.type,
        content: c.content,
        status: c.status,
        createdAt: c.createdAt
      })),
      approvedGate,
      introducedInMilestoneId: matchingAudits[0]?.id || 'ms_init',
      introducedInVersion: matchingAudits[0]?.targetVersion || '1.0.0'
    };
  }
}

