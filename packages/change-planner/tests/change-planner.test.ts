import { describe, it, expect } from 'vitest';
import { ProposalBuilder } from '../src/proposal-builder.js';
import { IntentAnalysisEngine } from '../src/intent-analyzer.js';
import { ChangeProposalSchema } from '../src/schemas.js';

describe('ProposalBuilder & ChangePlanningEngine Tests', () => {
  const intentEngine = new IntentAnalysisEngine();
  const proposalBuilder = new ProposalBuilder();

  it('builds a structured ChangeProposal for "Add Careers" matching schema', async () => {
    const request = {
      id: 'req-careers',
      prompt: 'Add a Careers page with job listings and department categories',
      baselineRevisionId: 'v1.0.0',
      createdAt: new Date().toISOString()
    };

    const intent = await intentEngine.analyzeIntent(request);
    const proposal = proposalBuilder.buildProposal(request, intent);

    expect(proposal.id).toBeDefined();
    expect(proposal.status).toBe('PENDING_REVIEW');
    expect(proposal.proposedOperations.length).toBeGreaterThanOrEqual(4);

    // Verify operations structure
    const pageOp = proposal.proposedOperations.find(op => op.target === 'architecture.pages');
    expect(pageOp).toBeDefined();
    expect(pageOp?.action).toBe('add');
    expect((pageOp?.payload as any).id).toBe('careers');
    expect(pageOp?.rationale).toBeDefined();

    const entityOp = proposal.proposedOperations.find(op => op.target === 'contentModel.entities');
    expect(entityOp).toBeDefined();
    expect(entityOp?.action).toBe('add');
    expect((entityOp?.payload as any).id).toBe('jobListing');

    // Schema validation
    const parsed = ChangeProposalSchema.safeParse(proposal);
    expect(parsed.success).toBe(true);
  });

  it('builds a ChangeProposal for "Make design premium" with color and typography tokens', async () => {
    const request = {
      id: 'req-design',
      prompt: 'Make the design feel more premium with darker colors and serif typography',
      baselineRevisionId: 'v1.0.0',
      createdAt: new Date().toISOString()
    };

    const intent = await intentEngine.analyzeIntent(request);
    const proposal = proposalBuilder.buildProposal(request, intent);

    expect(proposal.summary.affectedBlueprints).toContain('DESIGN_SYSTEM');
    const colorOp = proposal.proposedOperations.find(op => op.target === 'designSystem.tokens.colors');
    expect(colorOp).toBeDefined();
    expect(colorOp?.action).toBe('modify');
  });
});

