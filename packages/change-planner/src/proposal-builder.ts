import type { ChangeProposal, RefinementIntent, RefinementRequest, ProposedOperation } from './types.js';
import { ChangePlanningEngine } from './change-planner.js';
import { ChangeRationaleGenerator } from '@sitespec/change-rationale';

export interface ProposalBuilderOptions {
  planningEngine?: ChangePlanningEngine;
  rationaleGenerator?: ChangeRationaleGenerator;
}

export class ProposalBuilder {
  private planningEngine: ChangePlanningEngine;
  private rationaleGenerator: ChangeRationaleGenerator;

  constructor(options?: ProposalBuilderOptions) {
    this.planningEngine = options?.planningEngine || new ChangePlanningEngine();
    this.rationaleGenerator = options?.rationaleGenerator || new ChangeRationaleGenerator();
  }

  buildProposal(
    request: RefinementRequest,
    intent: RefinementIntent,
    baselineSpec?: any
  ): ChangeProposal {
    const operations: ProposedOperation[] = this.planningEngine.planOperations(intent, baselineSpec);

    const rationales = this.rationaleGenerator.generateRationales(operations, request.prompt);

    // Attach rationale text and id to operations
    const operationsWithRationale = operations.map(op => {
      const match = rationales.find(r => r.operationId === op.id);
      return {
        ...op,
        rationaleId: match?.id,
        rationale: match?.reason
      };
    });

    const summary = this.planningEngine.summarizeOperations(operationsWithRationale);

    const proposalId = `prop_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`;
    const now = new Date().toISOString();

    return {
      id: proposalId,
      sourceRequest: request.prompt,
      requestId: request.id,
      baselineRevisionId: request.baselineRevisionId,
      intent,
      proposedOperations: operationsWithRationale,
      rationales,
      status: 'PENDING_REVIEW',
      summary,
      createdAt: now,
      updatedAt: now
    };
  }
}

