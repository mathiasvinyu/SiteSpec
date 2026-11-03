import { describe, it, expect } from 'vitest';
import { ObjectiveCoverageAnalyzer } from '../src/analyzers/objective-coverage-analyzer.js';
import path from 'node:path';

describe('ObjectiveCoverageAnalyzer', () => {
  it('audits business objective coverage against specifications', async () => {
    const analyzer = new ObjectiveCoverageAnalyzer();
    const projectRoot = path.resolve(__dirname, '../../../');
    const result = await analyzer.analyze(projectRoot);

    expect(result.summary.totalObjectives).toBeGreaterThan(0);
    expect(result.summary.coveragePercentage).toBeGreaterThanOrEqual(0);
    expect(result.coveredObjectives.length + result.unsupportedObjectives.length).toBe(result.summary.totalObjectives);
  });
});

