import {
  TimelineMilestone,
  MilestoneComparison
} from './schemas.js';
import { SnapshotReconstructor } from './snapshot-reconstructor.js';

export class MilestoneComparator {
  private reconstructor: SnapshotReconstructor;

  constructor(reconstructor: SnapshotReconstructor) {
    this.reconstructor = reconstructor;
  }

  async compareMilestones(
    sourceMilestone: TimelineMilestone,
    targetMilestone: TimelineMilestone
  ): Promise<MilestoneComparison> {
    const sourceSnap = (await this.reconstructor.reconstructSnapshot(sourceMilestone)) || {};
    const targetSnap = (await this.reconstructor.reconstructSnapshot(targetMilestone)) || {};

    // Compute basic additions, deletions, modifications
    const sourceKeys = Object.keys(sourceSnap);
    const targetKeys = Object.keys(targetSnap);

    const additions = targetKeys.filter((k) => !sourceKeys.includes(k)).length;
    const deletions = sourceKeys.filter((k) => !targetKeys.includes(k)).length;
    const common = targetKeys.filter((k) => sourceKeys.includes(k));
    let modifications = 0;

    for (const key of common) {
      if (JSON.stringify(sourceSnap[key]) !== JSON.stringify(targetSnap[key])) {
        modifications++;
      }
    }

    return {
      sourceMilestone,
      targetMilestone,
      computedAt: new Date().toISOString(),
      summary: {
        totalAdditions: additions,
        totalDeletions: deletions,
        totalModifications: modifications,
        breakingChangesCount: deletions > 0 ? deletions : 0
      },
      domainDiffs: {
        sourceVersion: sourceMilestone.targetVersion,
        targetVersion: targetMilestone.targetVersion,
        diffDetails: { additions, deletions, modifications }
      }
    };
  }
}

