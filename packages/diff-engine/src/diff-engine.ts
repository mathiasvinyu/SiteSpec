import type { ChangeSet, ChangeSetStats, SemanticChange } from '@sitespec/change-analysis';
import { ChangeClassifier } from '@sitespec/change-analysis';
import { structuralDiff } from './structural-diff.js';

export interface DiffEngineOptions {
  sourceVersionName?: string;
  targetVersionName?: string;
  contextType?: 'BUSINESS' | 'ARCHITECTURE' | 'CONTENT' | 'DESIGN' | 'SITESPEC' | 'AUTO';
}

export class DiffEngine {
  private classifier: ChangeClassifier;

  constructor() {
    this.classifier = new ChangeClassifier();
  }

  compare(source: unknown, target: unknown, options: DiffEngineOptions = {}): ChangeSet {
    const sourceVersion = options.sourceVersionName || 'Source Revision';
    const targetVersion = options.targetVersionName || 'Target Revision';
    const contextType = options.contextType || 'AUTO';

    const changes = this.classifier.classify(source, target, contextType);

    // Compute stats
    const stats: ChangeSetStats = {
      total: changes.length,
      added: 0,
      removed: 0,
      modified: 0,
      moved: 0,
      renamed: 0
    };

    for (const ch of changes) {
      if (ch.type === 'ADDED') stats.added++;
      else if (ch.type === 'REMOVED') stats.removed++;
      else if (ch.type === 'MODIFIED') stats.modified++;
      else if (ch.type === 'MOVED') stats.moved++;
      else if (ch.type === 'RENAMED') stats.renamed++;
    }

    return {
      sourceVersion,
      targetVersion,
      timestamp: new Date().toISOString(),
      changes,
      stats
    };
  }

  rawDiff(source: unknown, target: unknown) {
    return structuralDiff(source, target);
  }
}

