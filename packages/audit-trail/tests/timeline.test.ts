import { describe, it, expect } from 'vitest';
import { ActivityTimelineAggregator } from '../src/timeline.js';
import {
  AuditEntry,
  TargetType,
  ReviewerRole
} from '@sitespec/governance-model';

describe('Activity Timeline (US6)', () => {
  it('aggregates milestones from audit entries', () => {
    const entries: AuditEntry[] = [
      {
        id: '1',
        index: 0,
        timestamp: '2026-11-02T10:00:00Z',
        actorId: 'u1',
        actorName: 'Alice',
        actorRole: ReviewerRole.AUTHOR,
        action: 'CREATE_CYCLE',
        targetType: TargetType.ARCHITECTURE_BLUEPRINT,
        targetId: 'arch-1',
        targetVersion: '1.0.0',
        previousHash: 'genesis',
        entryHash: 'h1'
      },
      {
        id: '2',
        index: 1,
        timestamp: '2026-11-02T10:05:00Z',
        actorId: 'u1',
        actorName: 'Alice',
        actorRole: ReviewerRole.AUTHOR,
        action: 'SUBMIT_FOR_REVIEW',
        targetType: TargetType.ARCHITECTURE_BLUEPRINT,
        targetId: 'arch-1',
        targetVersion: '1.0.0',
        previousHash: 'h1',
        entryHash: 'h2'
      },
      {
        id: '3',
        index: 2,
        timestamp: '2026-11-02T11:00:00Z',
        actorId: 'u2',
        actorName: 'Bob',
        actorRole: ReviewerRole.APPROVER,
        action: 'APPROVE_GATE',
        targetType: TargetType.ARCHITECTURE_BLUEPRINT,
        targetId: 'arch-1',
        targetVersion: '1.0.0',
        rationale: 'Approved architecture layout',
        previousHash: 'h2',
        entryHash: 'h3'
      }
    ];

    const milestones = ActivityTimelineAggregator.aggregateMilestones(entries);
    expect(milestones).toHaveLength(3);
    expect(milestones[0].type).toBe('Version Created');
    expect(milestones[1].type).toBe('Review Requested');
    expect(milestones[2].type).toBe('Version Approved');
  });
});

