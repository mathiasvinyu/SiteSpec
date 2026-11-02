import { describe, it, expect, beforeEach } from 'vitest';
import * as path from 'path';
import * as fs from 'fs';
import {
  ReviewWorkflowEngine,
  AssignmentManager,
  CycleStore
} from '@sitespec/review-workflow';
import {
  ApprovalEngine,
  GenerationGuard
} from '@sitespec/approval-engine';
import {
  ReviewCommentsService,
  CommentStore
} from '@sitespec/review-comments';
import {
  AuditService,
  AuditLedger,
  ActivityTimelineAggregator
} from '@sitespec/audit-trail';
import {
  TargetType,
  ReviewerRole,
  FeedbackType,
  FeedbackStatus,
  WorkflowState,
  GateStatus
} from '@sitespec/governance-model';

describe('Collaborative Review & Approval Workflow E2E Quickstart (US1-US7)', () => {
  const baseDir = path.resolve(process.cwd(), '.sitespec', 'test-e2e-governance');

  beforeEach(() => {
    if (fs.existsSync(baseDir)) {
      fs.rmSync(baseDir, { recursive: true, force: true });
    }
  });

  it('runs complete lifecycle: Blueprint -> Review -> Assignment -> Comments -> Approval -> Timeline -> Generation Check', async () => {
    const cycleStore = new CycleStore(path.join(baseDir, 'cycles'));
    const commentStore = new CommentStore(path.join(baseDir, 'comments'));
    const auditLedger = new AuditLedger(path.join(baseDir, 'audit.jsonl'));

    const workflowEngine = new ReviewWorkflowEngine(cycleStore);
    const commentsService = new ReviewCommentsService(commentStore);
    const auditService = new AuditService(auditLedger);

    // 1. Author initiates review cycle for Architecture Blueprint
    let cycle = await workflowEngine.createCycle({
      targetType: TargetType.ARCHITECTURE_BLUEPRINT,
      targetId: 'arch-blueprint-v1',
      targetVersion: '1.0.0',
      targetContentHash: 'sha256:arch-blueprint-hash-1',
      title: 'Architecture Blueprint Review',
      authorId: 'user_author_1',
      authorName: 'Alex Author'
    });

    await auditService.recordAction(
      'user_author_1',
      'Alex Author',
      ReviewerRole.AUTHOR,
      'CREATE_CYCLE',
      TargetType.ARCHITECTURE_BLUEPRINT,
      cycle.targetId,
      cycle.targetVersion
    );

    expect(cycle.state).toBe(WorkflowState.DRAFT);

    // 2. Assign Reviewer and Approver
    cycle = AssignmentManager.assignStakeholder(cycle, {
      actorId: 'user_reviewer_1',
      actorName: 'Sam Reviewer',
      role: ReviewerRole.REVIEWER,
      targetType: TargetType.ARCHITECTURE_BLUEPRINT,
      targetId: cycle.targetId,
      assignedBy: 'user_author_1'
    });

    cycle = AssignmentManager.assignStakeholder(cycle, {
      actorId: 'user_approver_1',
      actorName: 'Pat Approver',
      role: ReviewerRole.APPROVER,
      targetType: TargetType.ARCHITECTURE_BLUEPRINT,
      targetId: cycle.targetId,
      assignedBy: 'user_author_1'
    });
    await cycleStore.save(cycle);

    // 3. Submit for Review
    cycle = await workflowEngine.submitForReview(cycle.id, 'user_author_1');
    await auditService.recordAction(
      'user_author_1',
      'Alex Author',
      ReviewerRole.AUTHOR,
      'SUBMIT_FOR_REVIEW',
      TargetType.ARCHITECTURE_BLUEPRINT,
      cycle.targetId,
      cycle.targetVersion,
      { beforeState: WorkflowState.DRAFT, afterState: WorkflowState.IN_REVIEW }
    );
    expect(cycle.state).toBe(WorkflowState.IN_REVIEW);

    // 4. Reviewer adds Change Request on a specific route
    const feedback = await commentsService.addFeedback({
      reviewCycleId: cycle.id,
      targetType: TargetType.ARCHITECTURE_BLUEPRINT,
      targetId: cycle.targetId,
      targetVersion: cycle.targetVersion,
      elementPath: '/routes/1',
      authorId: 'user_reviewer_1',
      authorName: 'Sam Reviewer',
      authorRole: ReviewerRole.REVIEWER,
      type: FeedbackType.CHANGE_REQUEST,
      content: 'Route should use kebab-case.'
    });

    await auditService.recordAction(
      'user_reviewer_1',
      'Sam Reviewer',
      ReviewerRole.REVIEWER,
      'REQUEST_CHANGES',
      TargetType.ARCHITECTURE_BLUEPRINT,
      cycle.targetId,
      cycle.targetVersion,
      { elementPath: '/routes/1', rationale: feedback.content }
    );

    // Verify blocker presence
    expect(await commentsService.hasBlockingChangeRequests(cycle.id)).toBe(true);

    // 5. Author resolves Change Request
    await commentsService.updateFeedbackStatus(cycle.id, feedback.id, FeedbackStatus.RESOLVED, 'user_author_1');
    expect(await commentsService.hasBlockingChangeRequests(cycle.id)).toBe(false);

    // 6. Approver records sign-off decision
    const decision = ApprovalEngine.recordDecision({
      cycle,
      gateId: cycle.gates[0].id,
      actorId: 'user_approver_1',
      actorName: 'Pat Approver',
      decision: 'Approve',
      rationale: 'All architectural boundaries and routes verified.',
      contentHash: cycle.targetContentHash
    });

    expect(decision.approved).toBe(true);
    cycle = decision.updatedCycle;
    cycle.state = WorkflowState.APPROVED;
    await cycleStore.save(cycle);

    await auditService.recordAction(
      'user_approver_1',
      'Pat Approver',
      ReviewerRole.APPROVER,
      'APPROVE_GATE',
      TargetType.ARCHITECTURE_BLUEPRINT,
      cycle.targetId,
      cycle.targetVersion,
      { afterState: WorkflowState.APPROVED, rationale: 'All architectural boundaries and routes verified.' }
    );

    // 7. Verify Generation Guard
    const eligibility = GenerationGuard.verifyGenerationEligibility(cycle.gates);
    expect(eligibility.eligible).toBe(true);

    // 8. Verify Activity Timeline Aggregation
    const history = await auditService.getHistoryForTarget(TargetType.ARCHITECTURE_BLUEPRINT, cycle.targetId);
    const milestones = ActivityTimelineAggregator.aggregateMilestones(history);

    expect(milestones.map((m) => m.type)).toEqual([
      'Version Created',
      'Review Requested',
      'Changes Requested',
      'Version Approved'
    ]);

    // 9. Verify Audit Integrity
    const integrity = await auditService.verifyIntegrity();
    expect(integrity.valid).toBe(true);
  });
});

