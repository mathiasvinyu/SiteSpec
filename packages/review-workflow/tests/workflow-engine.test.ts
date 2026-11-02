import { describe, it, expect, beforeEach } from 'vitest';
import * as fs from 'fs';
import * as path from 'path';
import {
  TargetType,
  WorkflowState,
  ReviewerRole,
  GovernanceValidationError
} from '@sitespec/governance-model';
import { ReviewWorkflowEngine } from '../src/workflow-engine.js';
import { CycleStore } from '../src/store/cycle-store.js';

describe('ReviewWorkflowEngine Integration (US1)', () => {
  const testDir = path.resolve(process.cwd(), '.sitespec', 'test-cycles-us1');
  let engine: ReviewWorkflowEngine;

  beforeEach(() => {
    if (fs.existsSync(testDir)) {
      fs.rmSync(testDir, { recursive: true, force: true });
    }
    const store = new CycleStore(testDir);
    engine = new ReviewWorkflowEngine(store);
  });

  it('creates cycle in Draft with Author assigned', async () => {
    const cycle = await engine.createCycle({
      targetType: TargetType.ARCHITECTURE_BLUEPRINT,
      targetId: 'arch-1',
      targetVersion: '1.0.0',
      targetContentHash: 'hash-initial-123',
      title: 'Architecture Review',
      authorId: 'author-1',
      authorName: 'Alex Author'
    });

    expect(cycle.state).toBe(WorkflowState.DRAFT);
    expect(cycle.assignments).toHaveLength(1);
    expect(cycle.assignments[0].role).toBe(ReviewerRole.AUTHOR);
  });

  it('fails submitForReview if no approver is assigned', async () => {
    const cycle = await engine.createCycle({
      targetType: TargetType.ARCHITECTURE_BLUEPRINT,
      targetId: 'arch-1',
      targetVersion: '1.0.0',
      targetContentHash: 'hash-123',
      title: 'Architecture Review',
      authorId: 'author-1',
      authorName: 'Alex Author'
    });

    await expect(engine.submitForReview(cycle.id, 'author-1')).rejects.toThrow(
      /At least one Approver must be assigned/
    );
  });

  it('detects mid-review spec hash modifications and invalidates approvals', async () => {
    const cycle = await engine.createCycle({
      targetType: TargetType.ARCHITECTURE_BLUEPRINT,
      targetId: 'arch-1',
      targetVersion: '1.0.0',
      targetContentHash: 'hash-v1',
      title: 'Architecture Review',
      authorId: 'author-1',
      authorName: 'Alex Author'
    });

    // Mid-review spec modification!
    const invalidated = await engine.checkSpecHashSync(cycle.id, 'hash-v2-modified');
    expect(invalidated.state).toBe(WorkflowState.CHANGES_REQUESTED);
    expect(invalidated.targetContentHash).toBe('hash-v2-modified');
  });
});

