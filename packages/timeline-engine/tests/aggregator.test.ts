import { describe, it, expect } from 'vitest';
import {
  TimelineAggregator,
  TimelineMilestoneCategory,
  MilestoneActorType
} from '../src/index.js';

describe('TimelineAggregator (US1)', () => {
  it('aggregates multi-stream records into ordered sequence', () => {
    const rawData = {
      versions: [
        {
          versionId: '1.0.0',
          timestamp: '2026-10-28T09:00:00Z',
          author: 'Alex Author',
          summary: 'Initial site specification',
          contentHash: 'hash-v1'
        },
        {
          versionId: '1.1.0',
          timestamp: '2026-10-31T15:00:00Z',
          author: 'Alex Author',
          summary: 'Added careers page',
          contentHash: 'hash-v2'
        }
      ],
      proposals: [
        {
          id: 'prop-1',
          userPrompt: 'Add careers page and recruitment FAQ',
          timestamp: '2026-10-29T10:00:00Z',
          author: 'AI Refinement Assistant'
        }
      ],
      reviewCycles: [
        {
          id: 'cycle-1',
          targetType: 'Architecture Blueprint',
          targetId: 'arch-1',
          targetVersion: '1.1.0',
          targetContentHash: 'hash-arch',
          state: 'Approved',
          title: 'Careers Architecture Review',
          authorId: 'user-1',
          authorName: 'Alex Author',
          createdAt: '2026-10-30T09:00:00Z',
          updatedAt: '2026-10-30T17:00:00Z',
          completedAt: '2026-10-30T17:00:00Z'
        }
      ]
    };

    const timeline = TimelineAggregator.aggregate(rawData);
    expect(timeline).toHaveLength(5);

    // Verify chronological ordering
    expect(timeline[0].category).toBe(TimelineMilestoneCategory.REVISION_COMMITTED); // 2026-10-28
    expect(timeline[1].category).toBe(TimelineMilestoneCategory.PROPOSAL);           // 2026-10-29
    expect(timeline[2].category).toBe(TimelineMilestoneCategory.REVIEW);             // 2026-10-30 09:00
    expect(timeline[3].category).toBe(TimelineMilestoneCategory.APPROVAL);           // 2026-10-30 17:00
    expect(timeline[4].category).toBe(TimelineMilestoneCategory.REVISION_COMMITTED); // 2026-10-31

    // Filter test
    const proposalsOnly = TimelineAggregator.filter(timeline, {
      categories: [TimelineMilestoneCategory.PROPOSAL]
    });
    expect(proposalsOnly).toHaveLength(1);
    expect(proposalsOnly[0].id).toBe('ms_prop_prop-1');
  });
});
