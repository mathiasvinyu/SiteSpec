import { TimelineMilestone } from './schemas.js';

export interface SnapshotSourceStore {
  getVersionSnapshot?(versionRef: string): Promise<Record<string, unknown> | null>;
  getProposalDetails?(proposalId: string): Promise<any | null>;
}

export class SnapshotReconstructor {
  private cache: Map<string, Record<string, unknown>> = new Map();
  private store: SnapshotSourceStore;

  constructor(store: SnapshotSourceStore) {
    this.store = store;
  }

  async reconstructSnapshot(milestone: TimelineMilestone): Promise<Record<string, unknown> | null> {
    if (this.cache.has(milestone.id)) {
      return this.cache.get(milestone.id)!;
    }

    // 1. Direct version commit snapshot
    if (milestone.snapshotRef && this.store.getVersionSnapshot) {
      const snap = await this.store.getVersionSnapshot(milestone.snapshotRef);
      if (snap) {
        this.cache.set(milestone.id, snap);
        return snap;
      }
    }

    // 2. Proposal snapshot (dry run virtual state)
    if (milestone.relatedProposalId && this.store.getProposalDetails) {
      const prop = await this.store.getProposalDetails(milestone.relatedProposalId);
      if (prop) {
        const virtualSnap = {
          isVirtual: true,
          proposalId: milestone.relatedProposalId,
          prompt: prop.userPrompt,
          proposedOperations: prop.proposedOperations || []
        };
        this.cache.set(milestone.id, virtualSnap);
        return virtualSnap;
      }
    }

    return null;
  }

  clearCache(): void {
    this.cache.clear();
  }
}

