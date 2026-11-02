import { describe, it, expect } from 'vitest';
import {
  TimelineMilestoneSchema,
  TimelineMilestoneCategory,
  MilestoneActorType,
  DecisionProvenanceSchema
} from '../src/index.js';

describe('Timeline Engine Schemas (Foundational)', () => {
  it('validates a complete TimelineMilestone', () => {
    const milestone = {
      id: 'ms-1',
      sequenceIndex: 0,
      timestamp: new Date().toISOString(),
      category: TimelineMilestoneCategory.APPROVAL,
      title: 'Architecture Gate Approved',
      summary: 'Architecture approved by Pat Approver',
      actorId: 'user-1',
      actorName: 'Pat Approver',
      actorRole: 'Approver',
      actorType: MilestoneActorType.HUMAN,
      targetType: 'Architecture Blueprint',
      targetId: 'arch-bp-1',
      targetVersion: '1.0.0',
      contentHash: 'hash-abc',
      snapshotAvailable: true,
      tags: ['architecture', 'governance']
    };

    expect(() => TimelineMilestoneSchema.parse(milestone)).not.toThrow();
  });

  it('validates DecisionProvenance schema', () => {
    const prov = {
      elementPath: '/routes/careers',
      originatingPrompt: 'Add careers page',
      changeRationale: 'Company is expanding hiring',
      reviewedBy: [],
      relatedComments: [],
      introducedInMilestoneId: 'ms-1',
      introducedInVersion: '1.0.0'
    };

    expect(() => DecisionProvenanceSchema.parse(prov)).not.toThrow();
  });
});

