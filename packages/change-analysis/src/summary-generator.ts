import type { ChangeSet, DiffSummary, SemanticChange } from './types.js';

export interface ImpactSummaryRef {
  criticalCount: number;
  hasBreakingChanges: boolean;
}

export class SummaryGenerator {
  generateSummary(changeSet: ChangeSet, impactReport?: { summary?: ImpactSummaryRef }): DiffSummary {
    const additions: string[] = [];
    const modifications: string[] = [];
    const removals: string[] = [];

    for (const change of changeSet.changes) {
      const desc = `${change.label}`;
      if (change.type === 'ADDED') {
        additions.push(desc);
      } else if (change.type === 'REMOVED') {
        removals.push(desc);
      } else if (change.type === 'MODIFIED' || change.type === 'MOVED' || change.type === 'RENAMED') {
        if (change.type === 'RENAMED') {
          modifications.push(`${change.label} (${change.oldValue} → ${change.newValue})`);
        } else if (change.type === 'MOVED') {
          modifications.push(`${change.label} moved under ${change.newValue}`);
        } else {
          modifications.push(desc);
        }
      }
    }

    const executiveSummary: string[] = [];
    executiveSummary.push(
      `Detected ${changeSet.stats.total} total changes between ${changeSet.sourceVersion} and ${changeSet.targetVersion}.`
    );

    if (changeSet.stats.added > 0) {
      executiveSummary.push(`Added ${changeSet.stats.added} new specifications/items.`);
    }
    if (changeSet.stats.removed > 0) {
      executiveSummary.push(`Removed ${changeSet.stats.removed} items.`);
    }
    if (changeSet.stats.modified + changeSet.stats.moved + changeSet.stats.renamed > 0) {
      executiveSummary.push(
        `Updated ${changeSet.stats.modified + changeSet.stats.moved + changeSet.stats.renamed} items (${changeSet.stats.renamed} renamed, ${changeSet.stats.moved} hierarchy shifts).`
      );
    }

    if (impactReport?.summary?.hasBreakingChanges) {
      executiveSummary.push(
        `⚠️ WARNING: Contains ${impactReport.summary.criticalCount} critical breaking changes requiring adapter or frontend migration!`
      );
    }

    const headline = `Blueprint Revision: +${changeSet.stats.added} / -${changeSet.stats.removed} / ~${changeSet.stats.modified + changeSet.stats.moved + changeSet.stats.renamed}`;

    return {
      headline,
      executiveSummary,
      keyAdditions: additions.slice(0, 10),
      keyModifications: modifications.slice(0, 10),
      keyRemovals: removals.slice(0, 10),
      totalChanges: changeSet.stats.total
    };
  }
}
