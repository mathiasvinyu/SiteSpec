import { describe, it, expect } from 'vitest';
import { SummaryGenerator } from '../../packages/change-analysis/src/index.js';
import { ValidationDeltaTracker } from '../../packages/version-history/src/index.js';
import type { ChangeSet } from '../../packages/change-analysis/src/index.js';

describe('SummaryGenerator & ValidationDeltaTracker', () => {
  it('generates executive bullet points and human-readable summary headline', () => {
    const generator = new SummaryGenerator();
    const changeSet: ChangeSet = {
      sourceVersion: 'v1.0.0',
      targetVersion: 'v1.1.0',
      timestamp: new Date().toISOString(),
      changes: [
        { id: '1', type: 'ADDED', category: 'ARCHITECTURE_PAGE', path: 'p1', identifier: 'careers', label: 'Careers Page' },
        { id: '2', type: 'REMOVED', category: 'CONTENT_ENTITY', path: 'e1', identifier: 'news', label: 'News Entity' }
      ],
      stats: { total: 2, added: 1, removed: 1, modified: 0, moved: 0, renamed: 0 }
    };

    const summary = generator.generateSummary(changeSet);
    expect(summary.totalChanges).toBe(2);
    expect(summary.keyAdditions).toContain('Careers Page');
    expect(summary.keyRemovals).toContain('News Entity');
    expect(summary.executiveSummary.length).toBeGreaterThan(0);
  });

  it('tracks resolved versus introduced validation issues and computes net score', () => {
    const tracker = new ValidationDeltaTracker();
    const srcIssues = [{ ruleId: 'W001', message: 'Missing meta description', severity: 'WARNING' as const }];
    const tgtIssues = [{ ruleId: 'E001', message: 'Broken navigation link', severity: 'ERROR' as const }];

    const delta = tracker.computeDelta(srcIssues, tgtIssues);
    expect(delta.resolvedIssues).toHaveLength(1);
    expect(delta.introducedIssues).toHaveLength(1);
    expect(delta.netHealthScore).toBeLessThan(0); // Warning resolved (+5) but Error introduced (-15) => -10
  });
});

