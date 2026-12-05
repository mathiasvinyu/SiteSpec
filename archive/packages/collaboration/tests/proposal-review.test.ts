import { describe, it, expect, beforeEach } from 'vitest';
import { ProposalSessionBinder } from '../src/integrations/proposal-session-binder.js';
import { AnnotationService } from '@sitespec/review-annotations';
import { ReviewSession } from '@sitespec/review-sessions';

describe('ProposalSessionBinder & AI Refinement Integration', () => {
  let binder: ProposalSessionBinder;
  let annotationService: AnnotationService;

  beforeEach(() => {
    annotationService = new AnnotationService();
    binder = new ProposalSessionBinder(annotationService);
  });

  it('binds change proposal to review session and attaches comments to diff elements', async () => {
    const session: ReviewSession = {
      sessionId: 'sess-prop-1',
      title: 'Review Proposal 42',
      status: 'active',
      target: { targetType: 'change_proposal', targetId: 'prop-42', title: 'Add tax field' },
      hostUserId: 'u1',
      hostDisplayName: 'Alice',
      participantIds: ['u1'],
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };

    const binding = binder.bindProposal('prop-42', session, 'Added customerTaxId to Order');
    expect(binding.status).toBe('under_review');

    const annotation = await binder.commentOnDiffElement(
      'prop-42',
      'entities/Order/fields/customerTaxId',
      'u2',
      'Bob',
      'Check validation logic on this diff'
    );

    expect(annotation.targetKey).toBe('prop-42#entities/Order/fields/customerTaxId');
    expect(annotation.thread.comments[0].content).toBe('Check validation logic on this diff');
  });
});

