import { describe, it, expect } from 'vitest';
import {
  SnapshotReconstructor,
  TimelineMilestone,
  TimelineMilestoneCategory,
  MilestoneActorType
} from '../src/index.js';

describe('SnapshotReconstructor (US2)', () => {
  it('reconstructs point-in-time snapshot from version store', async () => {
    const mockStore = {
      async getVersionSnapshot(versionRef: string) {
        if (versionRef === '1.0.0') {
          return {
            site: { title: 'Baseline Site' },
            routes: [{ path: '/' }]
          };
        }
        return null;
      }
    };

    const reconstructor = new SnapshotReconstructor(mockStore);
    const milestone: TimelineMilestone = {
      id: 'ms_ver_1.0.0',
      sequenceIndex: 0,
      timestamp: '2026-10-28T09:00:00Z',
      category: TimelineMilestoneCategory.REVISION_COMMITTED,
      title: 'SiteSpec 1.0.0 Committed',
      summary: 'Initial site specification',
      actorId: 'alex',
      actorName: 'Alex Author',
      actorRole: 'Committer',
      actorType: MilestoneActorType.HUMAN,
      targetType: 'SiteSpec',
      targetId: 'sitespec',
      targetVersion: '1.0.0',
      contentHash: 'hash-v1',
      snapshotAvailable: true,
      snapshotRef: '1.0.0',
      tags: ['version']
    };

    const snapshot = await reconstructor.reconstructSnapshot(milestone);
    expect(snapshot).not.toBeNull();
    expect((snapshot as any).site.title).toBe('Baseline Site');
  });
});

