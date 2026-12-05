import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import fs from 'node:fs/promises';
import path from 'node:path';
import { CollaborativeReviewFacade } from '../src/facade/collaborative-review-facade.js';
import { SessionTargetLinker } from '@sitespec/review-sessions';
import { AuditLedger } from '@sitespec/audit-trail';
import { AuditCollaborationAdapter } from '../src/integrations/audit-collaboration-adapter.js';

describe('Collaborative Reviews End-to-End Workflow', () => {
  const testDir = path.resolve(process.cwd(), '.sitespec/e2e-test-audit');
  const ledgerPath = path.join(testDir, 'audit.jsonl');
  let facade: CollaborativeReviewFacade;

  beforeEach(() => {
    const ledger = new AuditLedger(ledgerPath);
    const adapter = new AuditCollaborationAdapter(ledger);
    facade = new CollaborativeReviewFacade(adapter);
  });

  afterEach(async () => {
    try {
      await fs.rm(testDir, { recursive: true, force: true });
    } catch {
      // ignore
    }
  });

  it('executes full collaborative lifecycle: SiteSpec -> Session -> Reviewers -> Discussion -> Proposal -> Analyst -> Approval -> Audit', async () => {
    // 1. Host creates review session targeting a canonical SiteSpec
    const target = SessionTargetLinker.linkSiteSpec('sitespec-v1', 'Storefront Master Spec');
    const session = await facade.startSession({
      title: 'Global Storefront Launch Review',
      description: 'Multi-stakeholder review of payment and catalog specifications',
      target,
      hostUserId: 'lead-arch-1',
      hostDisplayName: 'Alice (Architect)'
    });

    expect(session.status).toBe('created');
    expect(session.target.targetId).toBe('sitespec-v1');

    // 2. Multiple Reviewers Join with distinct roles
    await facade.joinParticipant(session.sessionId, 'rev-bob', 'Bob (Lead Developer)', 'Reviewer');
    await facade.joinParticipant(session.sessionId, 'app-carol', 'Carol (Product Director)', 'Approver');

    const participants = facade.presenceService.getParticipants(session.sessionId);
    expect(participants).toHaveLength(3);
    expect(facade.presenceService.getApprovers(session.sessionId)).toHaveLength(1);

    // 3. Contextual Annotations & Discussion
    const annotation = await facade.annotationService.createAnnotation({
      sessionId: session.sessionId,
      targetType: 'entity',
      targetKey: 'entities/Order/fields/customerTaxId',
      title: 'Tax Identifier Scope',
      creatorId: 'rev-bob',
      creatorName: 'Bob',
      creatorRole: 'Reviewer',
      initialComment: {
        type: 'question',
        content: 'Is customerTaxId mandatory for all regions or conditional?'
      }
    });

    // Alice replies with a decision note
    await facade.annotationService.getThreadService().addReply({
      sessionId: session.sessionId,
      threadId: annotation.thread.threadId,
      authorId: 'lead-arch-1',
      authorName: 'Alice',
      authorRole: 'Author',
      type: 'decision_note',
      content: 'Decision Note: Mandatory for EU B2B only.'
    });

    // Carol resolves the thread
    await facade.annotationService.getThreadService().updateThreadStatus(
      annotation.thread.threadId,
      'resolved',
      'app-carol',
      'Carol',
      'Confirmed with finance.'
    );

    const updatedAnn = facade.annotationService.getAnnotation(annotation.annotationId);
    expect(updatedAnn?.thread.status).toBe('resolved');

    // 4. AI Refinement Proposal Review
    facade.proposalBinder.bindProposal('prop-tax-validation', session, 'Add tax rule to Order');
    const diffAnn = await facade.proposalBinder.commentOnDiffElement(
      'prop-tax-validation',
      'entities/Order/rules',
      'rev-bob',
      'Bob',
      'Validates against VAT schema'
    );
    expect(diffAnn.targetKey).toBe('prop-tax-validation#entities/Order/rules');

    // 5. AI Project Analyst in-session inquiry
    vi.spyOn(facade.analystBridge['analystService'], 'ask').mockResolvedValue({
      intent: 'ARCHITECTURE_RATIONALE',
      confidence: 1.0,
      answer: 'This entity is structured to satisfy EU invoicing compliance.',
      deterministicFindings: [],
      citations: [{ source: 'spec.md', reference: 'FR-008' }]
    } as any);

    const aiRes = await facade.analystBridge.askInSession({
      sessionId: session.sessionId,
      userId: 'rev-bob',
      userName: 'Bob',
      question: 'Why was this structure chosen?'
    });
    expect(aiRes.answer).toContain('EU invoicing compliance');

    // 6. Approval Visibility & Governance
    facade.approvalService.initProjection(session.sessionId, 'prop-tax-validation', 1, ['app-carol']);
    const approvalState = await facade.approvalService.recordVote({
      sessionId: session.sessionId,
      userId: 'app-carol',
      displayName: 'Carol',
      role: 'Approver',
      decision: 'approved',
      notes: 'Specification & tax proposals approved.'
    });
    expect(approvalState.overallStatus).toBe('approved');

    // 7. Session Closure
    const closed = await facade.closeSession(
      session.sessionId,
      'lead-arch-1',
      'Alice',
      'Author'
    );
    expect(closed.sessionId).toBe(session.sessionId);

    // 8. Verify Activity Feed & Audit Trail
    const feed = facade.feedService.getFeed(session.sessionId);
    expect(feed.length).toBeGreaterThanOrEqual(2);

    const auditEntries = await facade.auditAdapter.getLedger().readAll();
    expect(auditEntries.length).toBeGreaterThan(0);
  });
});
