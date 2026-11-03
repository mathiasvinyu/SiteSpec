import { describe, it, expect } from 'vitest';
import { RecentChangesAnalyzer } from '../src/analyzers/recent-changes-analyzer.js';
import path from 'node:path';

describe('RecentChangesAnalyzer', () => {
  it('aggregates recent changes and returns structured summary', async () => {
    const analyzer = new RecentChangesAnalyzer();
    const projectRoot = path.resolve(__dirname, '../../../');
    const result = await analyzer.analyze(projectRoot, 14);

    expect(result.milestoneCount).toBeGreaterThan(0);
    expect(result.changedBlueprints.length).toBeGreaterThan(0);
    expect(result.timeframe.since).toBeDefined();
    expect(result.timeframe.until).toBeDefined();
  });
});

