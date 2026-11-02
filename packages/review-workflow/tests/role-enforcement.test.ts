import { describe, it, expect, beforeEach } from 'vitest';
import {
  ReviewerRole,
  TargetType,
  WorkflowState,
  GovernanceValidationError
} from '@sitespec/governance-model';
import { ReviewWorkflowEngine } from '../src/workflow-engine.js';
import { CycleStore } from '../src/store/cycle-store.js';
import { AssignmentManager } from '../src/assignment-manager.js';
import { PermissionValidator } from '../src/permission-validator.js';
import { ReviewQueue } from '../src/review-queue.js';
import * as path from 'path';
import * as fs from 'fs';

describe('Role Enforcement & Assignments (US2)', () => {
  const testDir = path.resolve(process.cwd(), '.sitespec', 'test-cycles-us2');
  let engine: ReviewWorkflowEngine;

  beforeEach(() => {
    if (fs.existsSync(testDir)) {
      fs.rmSync(testDir, { recursive: true, force: true });
    }
    const store = new CycleStore(testDir);
    engine = new ReviewWorkflowEngine(store);
  });

  it('assigns and removes approver stakeholders cleanly', async () => {
    let cycle = await engine.createCycle({
      targetType: TargetType.ARCHITECTURE_BLUEPRINT,
      targetId: 'arch-1',
      targetVersion: '1.0.0',
      targetContentHash: 'hash-123',
      title: 'Arch Review',
      authorId: 'author-1',
      authorName: 'Alex Author'
    });

    // Assign approver
    cycle = AssignmentManager.assignStakeholder(cycle, {
      actorId: 'approver-1',
      actorName: 'Pat Approver',
      role: ReviewerRole.APPROVER,
      targetType: TargetType.ARCHITECTURE_BLUEPRINT,
      targetId: 'arch-1',
      assignedBy: 'author-1'
    });

    expect(cycle.assignments).toHaveLength(2);
    expect(cycle.gates[0].assignedApproverIds).toContain('approver-1');

    // Remove approver
    cycle = AssignmentManager.removeStakeholder(cycle, 'approver-1', 'admin-1', 'Reassigning duties');
    expect(cycle.assignments).toHaveLength(1);
    expect(cycle.gates[0].assignedApproverIds).not.toContain('approver-1');
  });

  it('blocks author self-approval', () => {
    expect(() =>
      PermissionValidator.validateAuthorSelfApproval('author-1', 'author-1', ReviewerRole.APPROVER)
    ).toThrow(/Separation of duties violation/);
  });

  it('filters pending reviews for assigned actors via review queue', async () => {
    let cycle = await engine.createCycle({
      targetType: TargetType.ARCHITECTURE_BLUEPRINT,
      targetId: 'arch-1',
      targetVersion: '1.0.0',
      targetContentHash: 'hash-123',
      title: 'Arch Review',
      authorId: 'author-1',
      authorName: 'Alex Author'
    });

    cycle = AssignmentManager.assignStakeholder(cycle, {
      actorId: 'approver-1',
      actorName: 'Pat Approver',
      role: ReviewerRole.APPROVER,
      targetType: TargetType.ARCHITECTURE_BLUEPRINT,
      targetId: 'arch-1',
      assignedBy: 'author-1'
    });

    const store = new CycleStore(testDir);
    await store.save(cycle);

    // Submit for review
    cycle = await engine.submitForReview(cycle.id, 'author-1');

    const pending = ReviewQueue.getPendingReviewsForActor([cycle], 'approver-1');
    expect(pending).toHaveLength(1);
    expect(pending[0].id).toBe(cycle.id);
  });
});

