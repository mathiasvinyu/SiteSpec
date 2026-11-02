import { describe, it, expect } from 'vitest';
import {
  MilestoneComparator,
  SnapshotReconstructor,
  TimelineMilestone,
  TimelineMilestoneCategory,
  MilestoneActorType
} from '../src/index.js';

describe('MilestoneComparator (US4)', () => {
  it('computes structured evolution diff between two milestones', async () => {
    const mockStore = {
      async getVersionSnapshot(versionRef: string) {
        if (versionRef === '1.0.0') {
          return { site: { title: 'Site v1' } };
        }
        if (versionRef === '2.0.0') {
          return { site: { title: 'Site v2' }, careers: { route: '/careers' } };
        }
        return null;
      }
    };

    const reconstructor = new SnapshotReconstructor(mockStore);
    const comparator = new MilestoneComparator(reconstructor);

    const m1: TimelineMilestone = {
      id: 'm1',
      sequenceIndex: 0,
      timestamp: '2026-10-28T09:00:00Z',
      category: TimelineMilestoneCategory.REVISION_COMMITTED,
      title: 'v1.0.0',
      summary: 'Baseline',
      actorId: 'alex',
      actorName: 'Alex Author',
      actorRole: 'Committer',
      actorType: MilestoneActorType.HUMAN,
      targetType: 'SiteSpec',
      targetId: 'sitespec',
      targetVersion: '1.0.0',
      contentHash: 'h1',
      snapshotAvailable: true,
      snapshotRef: '1.0.0',
      tags: []
    };

    const m2: TimelineMilestone = {
      id: 'm2',
      sequenceIndex: 1,
      timestamp: '2026-10-31T09:00:00Z',
      category: TimelineMilestoneCategory.REVISION_COMMITTED,
      title: 'v2.0.0',
      summary: 'Added careers',
      actorId: 'alex',
      actorName: 'Alex Author',
      actorRole: 'Committer',
      actorType: MilestoneActorType.HUMAN,
      targetType: 'SiteSpec',
      targetId: 'sitespec',
      targetVersion: '2.0.0',
      contentHash: 'h2',
      snapshotAvailable: true,
      snapshotRef: '2.0.0',
      tags: []
    };

    const comparison = await comparator.compareMilestones(m1, m2);
    expect(comparison.summary.totalAdditions).toBe(1); // 'careers'
    expect(comparison.summary.totalModifications).toBe(1); // 'site' title changed
    expect(comparison.summary.totalDeletions).toBe(0);
  });
});

